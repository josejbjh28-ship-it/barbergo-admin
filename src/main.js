import { adminLogin, adminLogout, isAdminAuthenticated } from './services/auth.js';
import { renderAdminShell, showToast } from './components/Layout.js';
import { renderDashboardPage } from './pages/DashboardPage.js';
import { renderUsuariosPage } from './pages/UsuariosPage.js';
import {
  renderBarberiasAdminPage,
  renderCitasAdminPage,
  renderProductosAdminPage,
  renderServiciosAdminPage,
} from './pages/CatalogosPage.js';
import { renderImagenesPage } from './pages/ImagenesPage.js';

function getPath() {
  const hash = window.location.hash.replace(/^#/, '') || '/dashboard';
  return hash.startsWith('/') ? hash : '/' + hash;
}

function renderLoginScreen() {
  document.getElementById('app').innerHTML = `
    <div class="min-h-screen flex items-center justify-center p-4 bg-[#09090B]">
      <div class="max-w-md w-full bg-[#18181B] border border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-6">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">Actividad 4.2 &bull; Puerto 5173</span>
          <h1 class="text-2xl font-black uppercase text-white font-heading mt-1">Panel Administrativo</h1>
          <p class="text-xs text-zinc-400 mt-1">Inicia sesión con JWT (Niveles 1, 2 y 3). Los clientes no tienen acceso a este módulo.</p>
        </div>

        <form id="formAdminLogin" class="space-y-4">
          <div>
            <label class="block text-xs uppercase text-zinc-400 font-bold mb-1">Correo Administrativo</label>
            <input type="email" name="email" id="admEmail" required class="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:border-red-600 focus:outline-none" />
          </div>
          <div>
            <label class="block text-xs uppercase text-zinc-400 font-bold mb-1">Contraseña</label>
            <input type="password" name="password" id="admPass" required maxlength="10" class="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:border-red-600 focus:outline-none" />
          </div>
          <button type="submit" class="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black uppercase text-xs font-heading shadow-lg">
            Ingresar al Panel
          </button>
        </form>

        <div class="pt-4 border-t border-zinc-800 space-y-2">
          <p class="text-[10px] uppercase font-bold text-zinc-500">Accesos Rápidos (3 Niveles — Pass: password):</p>
          <div class="grid grid-cols-1 gap-1.5 text-[11px]">
            <button type="button" data-demo="dueno@softwarebarbers.com" class="px-3 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300">Nivel 1: Superadministrador (dueno@softwarebarbers.com)</button>
            <button type="button" data-demo="superadmin@barb01.com" class="px-3 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300">Nivel 2: Administrador (superadmin@barb01.com)</button>
            <button type="button" data-demo="barbero@barb01.com" class="px-3 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300">Nivel 3: Operador (barbero@barb01.com)</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-demo]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('admEmail').value = btn.dataset.demo;
      document.getElementById('admPass').value = 'password';
    });
  });

  document.getElementById('formAdminLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await adminLogin(fd.get('email'), fd.get('password'));
      showToast('Sesión administrativa JWT iniciada.');
      window.location.hash = '#/dashboard';
      renderApp();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderApp() {
  if (!isAdminAuthenticated()) {
    renderLoginScreen();
    return;
  }

  const path = getPath();
  document.getElementById('app').innerHTML = renderAdminShell(path);

  document.getElementById('btnAdminLogout').addEventListener('click', async () => {
    await adminLogout();
    showToast('Sesión cerrada y JWT revocado.');
    renderLoginScreen();
  });

  const content = document.getElementById('admin-content');
  switch (path) {
    case '/usuarios':
      return renderUsuariosPage(content);
    case '/servicios':
      return renderServiciosAdminPage(content);
    case '/productos':
      return renderProductosAdminPage(content);
    case '/citas':
      return renderCitasAdminPage(content);
    case '/imagenes':
      return renderImagenesPage(content);
    case '/barberias':
      return renderBarberiasAdminPage(content);
    default:
      return renderDashboardPage(content);
  }
}

window.addEventListener('hashchange', renderApp);
window.addEventListener('DOMContentLoaded', renderApp);
