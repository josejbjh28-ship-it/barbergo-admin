import { apiRequest } from '../services/api.js';
import { getAdminUser } from '../services/auth.js';
import { escapeHtml, renderPagination, showToast } from '../components/Layout.js';

export async function renderUsuariosPage(container) {
  const me = getAdminUser();
  const canManage = ['dueno_software', 'superadmin'].includes(me?.rol);
  const rolesOptions = me?.rol === 'dueno_software'
    ? ['dueno_software', 'superadmin', 'admin', 'cliente']
    : ['admin', 'cliente'];

  let state = { search: '', rol: '', page: 1 };

  const load = async () => {
    const params = new URLSearchParams({
      search: state.search,
      rol: state.rol,
      page: String(state.page),
      per_page: '8',
    });

    const res = await apiRequest(`/usuarios?${params.toString()}`);
    const pageData = res.data;
    const rows = pageData.data || [];

    container.innerHTML = `
      <section class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">Control de Acceso y RBAC</span>
            <h1 class="text-2xl font-black uppercase text-white font-heading">Administración de Usuarios</h1>
          </div>
          <div class="flex flex-wrap gap-2">
            <input id="usrSearch" value="${escapeHtml(state.search)}" placeholder="Buscar nombre o correo..." class="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white focus:border-red-600 focus:outline-none" />
            <select id="usrRolFilter" class="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white">
              <option value="">Todos los roles</option>
              <option value="dueno_software" ${state.rol === 'dueno_software' ? 'selected' : ''}>dueno_software</option>
              <option value="superadmin" ${state.rol === 'superadmin' ? 'selected' : ''}>superadmin</option>
              <option value="admin" ${state.rol === 'admin' ? 'selected' : ''}>admin (Operador)</option>
              <option value="cliente" ${state.rol === 'cliente' ? 'selected' : ''}>cliente</option>
            </select>
            <button id="btnBuscarUsr" class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white">Buscar</button>
          </div>
        </div>

        ${canManage ? `
        <form id="formCrearUsuario" class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Nombre *</label>
            <input name="name" required class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          </div>
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Correo *</label>
            <input type="email" name="email" required class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          </div>
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Teléfono (10 dígitos)</label>
            <input type="tel" name="telefono" maxlength="10" pattern="[0-9]{10}" oninput="this.value=this.value.replace(/[^0-9]/g,'').slice(0,10)" class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          </div>
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Contraseña (6-10) *</label>
            <input type="password" name="password" required minlength="6" maxlength="10" class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          </div>
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Rol *</label>
            <select name="rol" class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white">
              ${rolesOptions.map(r => `<option value="${r}">${r}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase">Registrar</button>
        </form>
        ` : `<div class="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">Tu rol (${escapeHtml(me?.rol)}) tiene acceso de solo consulta en este módulo.</div>`}

        <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-4 overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-[10px] uppercase text-zinc-400 border-b border-zinc-800">
              <tr>
                <th class="py-2.5 px-2">Usuario</th>
                <th class="py-2.5 px-2">Teléfono</th>
                <th class="py-2.5 px-2">Rol</th>
                <th class="py-2.5 px-2">Estado</th>
                ${canManage ? '<th class="py-2.5 px-2 text-right">Acciones</th>' : ''}
              </tr>
            </thead>
            <tbody class="divide-y divide-zinc-800/80">
              ${rows.map(u => `
                <tr>
                  <td class="py-3 px-2">
                    <p class="font-bold text-white">${escapeHtml(u.name)}</p>
                    <p class="text-[11px] text-zinc-400">${escapeHtml(u.email)}</p>
                  </td>
                  <td class="py-3 px-2 font-mono text-zinc-300">${escapeHtml(u.telefono || '—')}</td>
                  <td class="py-3 px-2">
                    ${canManage && u.id !== me.id ? `
                      <select data-change-rol="${u.id}" class="px-2 py-1 rounded bg-zinc-950 border border-zinc-700 text-[11px] text-white">
                        ${rolesOptions.map(r => `<option value="${r}" ${u.rol === r ? 'selected' : ''}>${r}</option>`).join('')}
                        ${!rolesOptions.includes(u.rol) ? `<option value="${u.rol}" selected>${u.rol}</option>` : ''}
                      </select>
                    ` : `<span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-bold uppercase">${escapeHtml(u.rol)}</span>`}
                  </td>
                  <td class="py-3 px-2">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.activo ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'}">
                      ${u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  ${canManage ? `
                    <td class="py-3 px-2 text-right space-x-1.5 whitespace-nowrap">
                      ${u.id !== me.id ? `
                        <button data-toggle-activo="${u.id}" class="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold text-zinc-200">${u.activo ? 'Desactivar' : 'Activar'}</button>
                        <button data-del-usr="${u.id}" class="px-2.5 py-1 rounded bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white text-[11px] font-bold">Eliminar</button>
                      ` : '<span class="text-zinc-500 text-[10px]">Tu cuenta</span>'}
                    </td>
                  ` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${renderPagination(pageData)}
        </div>
      </section>
    `;

    document.getElementById('btnBuscarUsr').addEventListener('click', () => {
      state.search = document.getElementById('usrSearch').value.trim();
      state.rol = document.getElementById('usrRolFilter').value;
      state.page = 1;
      load();
    });

    container.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.page = Number(btn.dataset.page);
        load();
      });
    });

    const formCrear = document.getElementById('formCrearUsuario');
    if (formCrear) {
      formCrear.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(formCrear);
        try {
          await apiRequest('/usuarios', {
            method: 'POST',
            body: {
              name: fd.get('name'),
              email: fd.get('email'),
              telefono: fd.get('telefono') || null,
              password: fd.get('password'),
              rol: fd.get('rol'),
            },
          });
          showToast('Usuario registrado correctamente.');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    }

    container.querySelectorAll('[data-change-rol]').forEach(sel => {
      sel.addEventListener('change', async () => {
        try {
          await apiRequest(`/usuarios/${sel.dataset.changeRol}/rol`, {
            method: 'PATCH',
            body: { rol: sel.value },
          });
          showToast('Rol actualizado.');
          load();
        } catch (err) {
          showToast(err.message, 'error');
          load();
        }
      });
    });

    container.querySelectorAll('[data-toggle-activo]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await apiRequest(`/usuarios/${btn.dataset.toggleActivo}/activo`, { method: 'PATCH' });
          showToast('Estado de cuenta actualizado.');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('[data-del-usr]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar este usuario?')) return;
        try {
          await apiRequest(`/usuarios/${btn.dataset.delUsr}`, { method: 'DELETE' });
          showToast('Usuario eliminado.');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  };

  await load();
}
