const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);
  return res.json();
}

export const api = {
  getBots: () => request('/api/bots'),
  getBot: (id) => request(`/api/bots/${id}`),
  sendMessage: (id, sessionId, userMessage) =>
    request(`/api/bots/${id}/chat`, {
      method: 'POST',
      body: JSON.stringify({ sessionId, userMessage }),
    }),
  resetSession: (id, sessionId) =>
    request(`/api/bots/${id}/chat/${sessionId}`, { method: 'DELETE' }),
};
