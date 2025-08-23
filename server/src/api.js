

import express from 'express'
import cors from 'cors'

export function makeApp() {
  const app = express()

  app.use(express.json({ limit: '1mb' }))

  const allowed = new Set([
    process.env.CORS_ORIGIN || 'http://localhost:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ])

  app.use(cors({
    origin(origin, cb) {
      // allow same-origin tools (curl/Postman) and no Origin (e.g., health checks)
      if (!origin || allowed.has(origin)) return cb(null, true)
      return cb(new Error(`CORS blocked: ${origin}`))
    },
    credentials: false
  }))

  return app
}
// src/api.js
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  console.log('[api] →', options.method || 'GET', url);
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  console.log('[api] ←', res.status, url);
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(msg || `HTTP ${res.status}`);
  }
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : null;
}

export const api = {
  getItems() { return request('/items'); },
  createItem({ text, category }) { return request('/items', { method: 'POST', body: JSON.stringify({ text, category }) }); },
  updateItem(id, data) { return request(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); },
  deleteItem(id) { return request(`/items/${id}`, { method: 'DELETE' }); },
};
