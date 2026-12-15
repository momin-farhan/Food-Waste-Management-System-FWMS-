import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const ADMIN_PANEL_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';

const publicApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export async function fetchPublicStats() {
  const { data } = await publicApi.get('/api/public/stats');
  return data;
}

export async function fetchPublicNgos() {
  const { data } = await publicApi.get('/api/public/ngos');
  return data;
}

export async function submitPublicDonation(payload) {
  const { data } = await publicApi.post('/api/public/donations', payload);
  return data;
}

export async function submitPublicVolunteer(payload) {
  const { data } = await publicApi.post('/api/public/volunteers', payload);
  return data;
}

export async function submitContactMessage(payload) {
  const { data } = await publicApi.post('/api/public/contact', payload);
  return data;
}

export default publicApi;
