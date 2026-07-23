import api, { setAccessToken, clearAccessToken } from '../lib/axios.js';

export async function register(payload) {
  const res = await api.post('/api/auth/register', payload);
  return res.data;
}

export async function login(payload) {
  const res = await api.post('/api/auth/login', payload);
  if (res.data?.data?.accessToken) setAccessToken(res.data.data.accessToken);
  return res.data;
}

export async function refresh() {
  const res = await api.post('/api/auth/refresh');
  if (res.data?.data?.accessToken) setAccessToken(res.data.data.accessToken);
  return res.data;
}

export async function logout() {
  try {
    const res = await api.post('/api/auth/logout');
    return res.data;
  } finally {
    clearAccessToken();
  }
}

export async function logoutAll() {
  try {
    const res = await api.post('/api/auth/logout-all');
    return res.data;
  } finally {
    clearAccessToken();
  }
}

export default { register, login, refresh, logout, logoutAll };
