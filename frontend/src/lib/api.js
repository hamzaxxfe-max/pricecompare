const BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    const res = await fetch(`${BASE}${path}`, { ...options, headers });
    if (res.status === 403 || res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
      throw new Error('Unauthorized');
    }
    const text = await res.text();
    if (!text) return null;
    const data = JSON.parse(text);
    if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);
    return data;
  } catch (e) {
    if (e.message === 'Unauthorized' || e.name === 'SyntaxError') throw e;
    throw new Error(e.message || 'Network error');
  }
}

export const auth = {
  register: (data) => request('/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/login', { method: 'POST', body: JSON.stringify(data) }),
};

export const products = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category) qs.set('category', params.category);
    if (params.sort) qs.set('sort', params.sort);
    return request(`/products?${qs}`);
  },
  get: (id) => request(`/products/${id}`),
  create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  addListing: (productId, data) => request(`/products/${productId}/listings`, { method: 'POST', body: JSON.stringify(data) }),
  categories: () => request('/products/categories'),
};

export const stores = {
  list: () => request('/stores'),
  create: (data) => request('/stores', { method: 'POST', body: JSON.stringify(data) }),
};

export const favorites = {
  list: () => request('/favorites'),
  add: (productId) => request(`/favorites/${productId}`, { method: 'POST' }),
  remove: (productId) => request(`/favorites/${productId}`, { method: 'DELETE' }),
};
