import axios from 'axios';
import Constants from 'expo-constants';
import { auth } from './firebase';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3001';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const user = auth?.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    } catch (error) {
      console.warn('Failed to get auth token:', error);
    }
  }
  return config;
});

// API functions
export const offersApi = {
  getAll: (params?: any) => api.get('/offers', { params }),
  getById: (id: string) => api.get(`/offers/${id}`),
  getMyOffers: () => api.get('/offers/my-offers'),
  create: (data: any) => api.post('/offers', data),
  update: (id: string, data: any) => api.put(`/offers/${id}`, data),
  delete: (id: string) => api.delete(`/offers/${id}`),
};

export const usersApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  getById: (id: string) => api.get(`/users/${id}`),
  addSkill: (data: any) => api.post('/users/skills', data),
  updateSkill: (id: string, data: any) => api.put(`/users/skills/${id}`, data),
  deleteSkill: (id: string) => api.delete(`/users/skills/${id}`),
};

export const matchmakerApi = {
  findMatches: (skillWanted: string) => api.post('/matchmaker/find-matches', { skillWanted }),
  getRecommendations: () => api.get('/matchmaker/recommendations'),
  extractSkills: (description: string) => api.post('/matchmaker/extract-skills', { description }),
};

export const transactionsApi = {
  getAll: () => api.get('/transactions'),
  getById: (id: string) => api.get(`/transactions/${id}`),
  create: (data: any) => api.post('/transactions', data),
  updateStatus: (id: string, status: string) => api.put(`/transactions/${id}/status`, { status }),
};

export const walletApi = {
  getBalance: () => api.get('/wallet'),
  getHistory: () => api.get('/wallet/history'),
  buyCredits: (amount: number, paymentIntentId: string) => 
    api.post('/wallet/buy-credits', { amount, paymentIntentId }),
};

export const reviewsApi = {
  create: (data: any) => api.post('/reviews', data),
  getUserReviews: (userId: string) => api.get(`/reviews/user/${userId}`),
};
