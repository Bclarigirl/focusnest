// src/api.js
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
console.log('[api] BASE_URL =', BASE_URL);   // <— add this line

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(msg || `HTTP ${res.status}`);
  }
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : null;
}

export const api = {
    async getItems() {
    return request('/items');
  },
  async createItem({ text, category }) {
    return request('/items', { method: 'POST', body: JSON.stringify({ text, category }) });
  },
  async updateItem(id, data) {
    return request(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },
  async deleteItem(id) {
    return request(`/items/${id}`, { method: 'DELETE' });
  },
};
