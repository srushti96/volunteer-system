import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Attach JWT on every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vh_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Centralised error normalisation
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.message ||
      err.message ||
      'Unexpected error';

    if (err.response?.status === 401) {
      localStorage.removeItem('vh_token');
      localStorage.removeItem('vh_user');
      window.location.href = '/login';
    }

    return Promise.reject(new Error(message));
  }
);

// ── Auth ───────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)  => API.post('/auth/register', data).then(r => r.data),
  login:    (data)  => API.post('/auth/login', data).then(r => r.data),
  getMe:    ()      => API.get('/auth/me').then(r => r.data),
};

// ── Volunteer (self) ───────────────────────────────────────────────────────────
export const volunteerAPI = {
  getProfile:     ()     => API.get('/volunteers/profile').then(r => r.data),
  updateProfile:  (data) => API.put('/volunteers/profile', data).then(r => r.data),
  getActivities:  ()     => API.get('/volunteers/activities').then(r => r.data),
};

// ── Admin ──────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:       ()          => API.get('/admin/stats').then(r => r.data),
  getVolunteers:  (params)    => API.get('/admin/volunteers', { params }).then(r => r.data),
  getVolunteer:   (id)        => API.get(`/admin/volunteers/${id}`).then(r => r.data),
  updateStatus:   (id, status) => API.patch(`/admin/volunteers/${id}/status`, { status }).then(r => r.data),
  updateVolunteer:(id, data)  => API.put(`/admin/volunteers/${id}`, data).then(r => r.data),
  deleteVolunteer:(id)        => API.delete(`/admin/volunteers/${id}`).then(r => r.data),
};

// ── Activities ─────────────────────────────────────────────────────────────────
export const activityAPI = {
  getAll:  ()     => API.get('/activities').then(r => r.data),
  create:  (data) => API.post('/activities', data).then(r => r.data),
};

export default API;
