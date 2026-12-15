import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_URL || 'http://localhost:5173';

const adminApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-FWMS-Admin': '1',
  },
  timeout: 15000,
});

export function getErrorMessage(error, fallback = 'Unable to complete request. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export const getSetupStatus = () => adminApi.get('/auth/setup').then((r) => r.data);
export const setupAdmin = (payload) => adminApi.post('/auth/setup', payload).then((r) => r.data);
export const loginAdmin = (payload) => adminApi.post('/auth/login', payload).then((r) => r.data);
export const logoutAdmin = () => adminApi.post('/auth/logout', {});
export const getAdminMe = () => adminApi.get('/auth/me').then((r) => r.data);
export const updateAdminMe = (payload) => adminApi.put('/auth/me', payload).then((r) => r.data);

export const getAnalytics = () => adminApi.get('/api/admin/analytics').then((r) => r.data);
export const getDonations = () => adminApi.get('/donations').then((r) => r.data);
export const addDonation = (payload) => adminApi.post('/add-donation', payload).then((r) => r.data);
export const assignPickup = (payload) => adminApi.post('/pickup', payload).then((r) => r.data);
export const recordDistribution = (payload) => adminApi.post('/distribution', payload).then((r) => r.data);

export const getDirectory = (kind) => adminApi.get(`/${kind}`).then((r) => r.data);
export const createDirectoryItem = (kind, payload) =>
  adminApi.post(`/${kind}`, payload).then((r) => r.data);
export const updateDirectoryItem = (kind, id, payload) =>
  adminApi.put(`/${kind}/${id}`, payload).then((r) => r.data);
export const deleteDirectoryItem = (kind, id) =>
  adminApi.delete(`/${kind}/${id}`, { data: {} });

export const getMessages = () => adminApi.get('/api/admin/messages').then((r) => r.data);
export const updateMessageStatus = (id, status) =>
  adminApi.patch(`/api/admin/messages/${id}`, { status }).then((r) => r.data);

export default adminApi;
