const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '');

export function getToken() {
  return localStorage.getItem('barbergo_admin_jwt');
}

export async function apiRequest(endpoint, { method = 'GET', body = null, auth = true, isFormData = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body && !isFormData) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = { success: false, message: `Error HTTP ${res.status}` };
  }

  if (res.status === 401 && auth) {
    localStorage.removeItem('barbergo_admin_jwt');
    localStorage.removeItem('barbergo_admin_user');
  }

  if (!res.ok) {
    const firstErr = data?.errors ? Object.values(data.errors).flat()[0] : null;
    const err = new Error(firstErr || data?.message || data?.error || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return data;
}
