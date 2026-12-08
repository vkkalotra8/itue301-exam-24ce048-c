const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export async function api(path, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  let data;
  try { data = await response.json(); } catch { data = {}; }
  if (!response.ok) {
    const error = new Error(data.message || 'The request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}
