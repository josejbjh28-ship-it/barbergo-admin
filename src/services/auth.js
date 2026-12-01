import { apiRequest } from './api.js';

const TOKEN_KEY = 'barbergo_admin_jwt';
const USER_KEY = 'barbergo_admin_user';

export function getAdminUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  return Boolean(localStorage.getItem(TOKEN_KEY) && getAdminUser());
}

export function roleLabel(rol) {
  return {
    dueno_software: 'Nivel 1 • Superadministrador',
    superadmin: 'Nivel 2 • Administrador',
    admin: 'Nivel 3 • Operador (Barbero)',
    cliente: 'Cliente',
  }[rol] || rol;
}

export async function adminLogin(email, password) {
  const res = await apiRequest('/admin/auth/login', {
    method: 'POST',
    auth: false,
    body: { email, password },
  });
  localStorage.setItem(TOKEN_KEY, res.data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
  return res.data;
}

export async function adminLogout() {
  try {
    await apiRequest('/admin/auth/logout', { method: 'POST', auth: true });
  } catch {
    // limpiar sesión local
  } finally {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
