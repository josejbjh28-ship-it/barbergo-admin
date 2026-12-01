import { getAdminUser, roleLabel } from '../services/auth.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function showToast(message, type = 'success') {
  const prev = document.getElementById('admin-toast');
  if (prev) prev.remove();
  const div = document.createElement('div');
  div.id = 'admin-toast';
  div.className = `fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border text-xs font-semibold shadow-2xl max-w-sm ${
    type === 'error'
      ? 'bg-red-950/95 border-red-600 text-red-100'
      : 'bg-emerald-950/95 border-emerald-600 text-emerald-100'
  }`;
  div.textContent = message;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 4200);
}

export function renderAdminShell(currentPath, contentHtml = '') {
  const user = getAdminUser();
  const isLevel1 = user?.rol === 'dueno_software';
  const isLevel1or2 = ['dueno_software', 'superadmin'].includes(user?.rol);

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊', visible: true },
    { path: '/usuarios', label: 'Usuarios y Roles', icon: '👥', visible: true },
    { path: '/servicios', label: 'Servicios', icon: '✂️', visible: isLevel1or2 },
    { path: '/productos', label: 'Productos', icon: '🧴', visible: isLevel1or2 },
    { path: '/citas', label: 'Citas y Agenda', icon: '📅', visible: true },
    { path: '/imagenes', label: 'Imágenes (Cloudinary)', icon: '🖼️', visible: true },
    { path: '/barberias', label: 'Barberías (SaaS)', icon: '🏪', visible: isLevel1 },
  ].filter(i => i.visible);

  return `
    <div class="min-h-screen flex flex-col md:flex-row bg-[#09090B]">
      <aside class="w-full md:w-64 bg-[#111114] border-b md:border-b-0 md:border-r border-zinc-800 p-4 flex flex-col justify-between gap-4">
        <div class="space-y-5">
          <div class="flex items-center gap-2.5 pb-3 border-b border-zinc-800">
            <div class="h-9 w-9 rounded-lg bg-red-600 flex items-center justify-center font-black text-white font-heading">B</div>
            <div>
              <span class="block text-sm font-black uppercase text-white font-heading">BarberGO Admin</span>
              <span class="block text-[10px] text-red-400 font-semibold">${escapeHtml(roleLabel(user?.rol))}</span>
            </div>
          </div>

          <nav class="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
            ${navItems.map(item => `
              <a href="#${item.path}" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                currentPath === item.path
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }">
                <span>${item.icon}</span>
                <span>${item.label}</span>
              </a>
            `).join('')}
          </nav>
        </div>

        <div class="pt-3 border-t border-zinc-800 space-y-2">
          <div class="text-xs">
            <p class="font-bold text-white truncate">${escapeHtml(user?.name)}</p>
            <p class="text-[11px] text-zinc-400 truncate">${escapeHtml(user?.email)}</p>
          </div>
          <button id="btnAdminLogout" class="w-full py-2 rounded-xl bg-zinc-900 hover:bg-red-600/20 border border-zinc-700 hover:border-red-600/50 text-xs font-bold text-zinc-300 hover:text-red-400 transition">
            Cerrar Sesión (Revocar JWT)
          </button>
        </div>
      </aside>

      <main id="admin-content" class="flex-1 p-5 md:p-8 overflow-y-auto">${contentHtml}</main>
    </div>
  `;
}

export function renderPagination(meta, onPageChangeAttr = 'data-page') {
  if (!meta || meta.last_page <= 1) return '';
  return `
    <div class="flex items-center justify-between pt-4 border-t border-zinc-800 text-xs text-zinc-400">
      <span>Página ${meta.current_page} de ${meta.last_page} (${meta.total} registros)</span>
      <div class="flex gap-2">
        <button ${onPageChangeAttr}="${meta.current_page - 1}" ${meta.current_page <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-white font-bold">Anterior</button>
        <button ${onPageChangeAttr}="${meta.current_page + 1}" ${meta.current_page >= meta.last_page ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-white font-bold">Siguiente</button>
      </div>
    </div>
  `;
}
