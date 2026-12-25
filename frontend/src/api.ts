// frontend/src/api.ts
// Unified API client for AeroVision Platform

export function getApiBase(): string {
  if (typeof window !== 'undefined') {
    const custom = localStorage.getItem('aerovision_custom_api');
    if (custom) return custom.replace(/\/+$/, '');
  }
  return (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
}

export function setCustomApiUrl(url: string) {
  if (!url) {
    localStorage.removeItem('aerovision_custom_api');
  } else {
    localStorage.setItem('aerovision_custom_api', url.trim().replace(/\/+$/, ''));
  }
}

export const API_BASE = getApiBase();

export function getStoredToken(): string | null {
  return localStorage.getItem('aerovision_token');
}

export function setStoredToken(token: string) {
  localStorage.setItem('aerovision_token', token);
}

export function clearStoredToken() {
  localStorage.removeItem('aerovision_token');
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function request(endpoint: string, options: RequestInit = {}, timeoutMs = 15000) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${getApiBase()}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include', // Send & receive HttpOnly auth cookies securely
      signal: options.signal ?? controller.signal,
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (response.status === 401) {
    clearStoredToken();
    if (!window.location.pathname.includes('/login') && window.location.pathname !== '/') {
      window.location.href = '/';
    }
  }

  if (!response.ok) {
    let errorDetail = `Server returned status ${response.status} (${response.statusText || 'Error'})`;
    try {
      const text = await response.text();
      if (text) {
        try {
          const errJson = JSON.parse(text);
          errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
        } catch {
          if (response.status === 502 || response.status === 503 || response.status === 504) {
            errorDetail = 'Backend server is starting up or waking on Render (free tier cold start). Please wait 20 seconds and retry.';
          } else {
            errorDetail = text.slice(0, 200);
          }
        }
      }
    } catch {
      // Response stream could not be read
    }
    throw new Error(errorDetail);
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

export const api = {
  // Auth
  signup: (data: any) => request('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => {
    clearStoredToken();
    fetch(`${getApiBase()}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
  },
  getProfile: () => request('/auth/me'),
  updateProfile: (data: any) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data: any) => request('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
  exportData: () => request('/auth/export-data'),
  deleteAccount: () => request('/auth/delete-account', { method: 'DELETE' }),

  // Dashboard
  getDashboardSummary: () => request('/dashboard/summary'),

  // Legal Consent-Based Vehicle & Challan Ownership Lookup
  getOwnershipProviderStatus: () => request('/ownership/provider-status'),
  lookupOwnership: (data: {
    phone: string;
    driving_license_number: string;
    rc_number?: string;
    consent: boolean;
  }) => request('/ownership/lookup', { method: 'POST', body: JSON.stringify(data) }),

  // Vehicles
  getVehicles: () => request('/vehicles'),
  addVehicle: (data: any) =>
    request('/vehicles', {
      method: 'POST',
      headers: { 'Idempotency-Key': generateIdempotencyKey() },
      body: JSON.stringify(data),
    }),
  createVehicle: (data: any) =>
    request('/vehicles', {
      method: 'POST',
      headers: { 'Idempotency-Key': generateIdempotencyKey() },
      body: JSON.stringify(data),
    }),
  getVehicle: (id: number) => request(`/vehicles/${id}`),
  updateVehicle: (id: number, data: any) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVehicle: (id: number) => request(`/vehicles/${id}`, { method: 'DELETE' }),

  // Challans
  getChallans: (status?: string, vehicleId?: number, search?: string, stateFilter?: string) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.append('status_filter', status);
    if (stateFilter && stateFilter !== 'all') params.append('state_filter', stateFilter);
    if (vehicleId) params.append('vehicle_id', vehicleId.toString());
    if (search) params.append('search', search);
    return request(`/challans?${params.toString()}`);
  },
  getChallanRegions: () => request('/challans/regions'),
  getChallansSummary: () => request('/challans/summary'),
  createChallan: (data: any) =>
    request('/challans', {
      method: 'POST',
      headers: { 'Idempotency-Key': generateIdempotencyKey() },
      body: JSON.stringify(data),
    }),
  uploadChallanDoc: (formData: FormData) => request('/challans/upload', { method: 'POST', body: formData }),
  updateChallan: (id: number, data: any) => request(`/challans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  recordChallanPayment: (id: number, data: any) => request(`/challans/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'PAID', ...data }) }),
  createDispute: (id: number, data: any) => request(`/challans/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'DISPUTED', ...data }) }),
  deleteChallan: (id: number) => request(`/challans/${id}`, { method: 'DELETE' }),
  seedExampleChallans: () => request('/challans/seed-examples', { method: 'POST' }),

  // Rules & Quizzes
  getRules: (category?: string, riskTier?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (riskTier) params.append('risk_tier', riskTier);
    if (search) params.append('search', search);
    return request(`/rules?${params.toString()}`);
  },
  getSignRules: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    return request(`/rules?${params.toString()}`);
  },
  getMistakeAwareness: () => request('/rules/mistakes'),
  getQuizQuestions: (category?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    return request(`/rules/quizzes?${params.toString()}`);
  },
  submitQuiz: (data: any) => request('/rules/quizzes/submit', { method: 'POST', body: JSON.stringify(data) }),
  getQuizHistory: () => request('/rules/quizzes/history'),

  // Dashcam Vault
  getStorageQuota: () => request('/vault/quota'),
  getVideos: (vehicleId?: number) => {
    const params = new URLSearchParams();
    if (vehicleId) params.append('vehicle_id', vehicleId.toString());
    return request(`/vault/videos?${params.toString()}`);
  },
  uploadVideo: (formData: FormData) => request('/vault/videos/upload', { method: 'POST', body: formData }),
  getVideoDetails: (id: number) => request(`/vault/videos/${id}`),
  getVideoStreamUrl: (id: number) => `${getApiBase()}/vault/videos/${id}/stream`,
  addBookmark: (id: number, data: any) => request(`/vault/videos/${id}/bookmark`, { method: 'POST', body: JSON.stringify(data) }),
  deleteVideo: (id: number) => request(`/vault/videos/${id}`, { method: 'DELETE' }),

  // AI Perception
  analyzeVideo: (videoId: number) => request(`/ai/analyze-video/${videoId}`, { method: 'POST' }),
  predictFrame: (formData: FormData) => request('/ai/predict-frame', { method: 'POST', body: formData }),
  updateEventFeedback: (eventId: number, feedback: string) => request(`/ai/events/${eventId}/feedback`, { method: 'PUT', body: JSON.stringify({ feedback }) }),
  getModelEvaluation: () => request('/ai/evaluation'),
  getModelStatus: () => request('/ai/evaluation'),

  // Admin
  getAdminMetrics: () => request('/admin/metrics'),
  getAdminUsers: () => request('/admin/users'),
  getAdminAuditLogs: () => request('/admin/audit-logs'),
  getAdminSystemHealth: () => request('/admin/system-health'),

  // Location-Aware Navigation & Traffic Sign Voice Alerts
  getMapConfig: () => request('/navigation/map-config'),
  getCorridors: () => request('/navigation/corridors'),
  getNavigationSigns: (params?: { corridor_id?: string; category?: string; verification_status?: string }) => {
    const q = new URLSearchParams();
    if (params?.corridor_id) q.append('corridor_id', params.corridor_id);
    if (params?.category) q.append('category', params.category);
    if (params?.verification_status) q.append('verification_status', params.verification_status);
    return request(`/navigation/signs?${q.toString()}`);
  },
  getSignDetails: (id: number) => request(`/navigation/signs/${id}`),
  createSign: (data: any) => request('/navigation/signs', { method: 'POST', body: JSON.stringify(data) }),
  verifySign: (id: number, status: string = 'VERIFIED') => request(`/navigation/signs/${id}/verify?verified_status=${status}`, { method: 'PUT' }),
  submitSignReport: (data: any) => request('/navigation/reports', { method: 'POST', body: JSON.stringify(data) }),
  getSignReports: () => request('/navigation/reports'),
  matchRoute: (data: any) => request('/navigation/match-route', { method: 'POST', body: JSON.stringify(data) }),
  quickPinTestSign: (params: { lat: number; lon: number; heading_deg?: number; sign_type?: string; distance_ahead_m?: number }) => {
    const q = new URLSearchParams({
      lat: String(params.lat),
      lon: String(params.lon),
      heading_deg: String(params.heading_deg ?? 0),
      sign_type: params.sign_type || 'Stop Sign',
      distance_ahead_m: String(params.distance_ahead_m || 180),
    });
    return request(`/navigation/quick-pin-test-sign?${q.toString()}`, { method: 'POST' });
  },
};
