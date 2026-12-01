import { apiRequest } from '../services/api.js';
import { escapeHtml, renderPagination, showToast } from '../components/Layout.js';

export async function renderServiciosAdminPage(container) {
  let state = { search: '', page: 1 };

  const load = async () => {
    const res = await apiRequest(`/servicios?search=${encodeURIComponent(state.search)}&page=${state.page}&per_page=8`);
    const pageData = res.data;
    const rows = pageData.data || pageData || [];

    container.innerHTML = `
      <section class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">CRUD Principal</span>
            <h1 class="text-2xl font-black uppercase text-white font-heading">Catálogo de Servicios</h1>
          </div>
          <div class="flex gap-2">
            <input id="srvSearch" value="${escapeHtml(state.search)}" placeholder="Buscar servicio..." class="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white" />
            <button id="btnBuscarSrv" class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white">Buscar</button>
          </div>
        </div>

        <form id="formCrearServicio" class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <input name="nombre" required placeholder="Nombre (ej. Corte Fade)" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <input name="descripcion" placeholder="Descripción breve" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <input type="number" step="0.01" name="precio" required placeholder="Precio ($)" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <input type="number" name="duracion_minutos" required value="30" placeholder="Duración (min)" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <button type="submit" class="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase">Agregar Servicio</button>
        </form>

        <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-4 overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-[10px] uppercase text-zinc-400 border-b border-zinc-800">
              <tr><th class="py-2 px-2">Servicio</th><th class="py-2 px-2">Precio</th><th class="py-2 px-2">Duración</th><th class="py-2 px-2 text-right">Acciones</th></tr>
            </thead>
            <tbody class="divide-y divide-zinc-800/80">
              ${rows.map(s => `
                <tr>
                  <td class="py-3 px-2 flex items-center gap-3">
                    <img src="${escapeHtml(s.imagen)}" class="h-10 w-14 rounded-lg object-cover border border-zinc-800" />
                    <div>
                      <p class="font-bold text-white">${escapeHtml(s.nombre)}</p>
                      <p class="text-[11px] text-zinc-400">${escapeHtml(s.descripcion || '')}</p>
                    </div>
                  </td>
                  <td class="py-3 px-2 font-bold text-red-400">$${Number(s.precio).toFixed(2)}</td>
                  <td class="py-3 px-2 text-zinc-300">${s.duracion_minutos} min</td>
                  <td class="py-3 px-2 text-right space-x-1.5 whitespace-nowrap">
                    <button data-edit-srv="${s.id}" data-nombre="${escapeHtml(s.nombre)}" data-precio="${s.precio}" data-dur="${s.duracion_minutos}" class="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-white font-bold">Editar</button>
                    <button data-del-srv="${s.id}" class="px-2.5 py-1 rounded bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold">Eliminar</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${renderPagination(pageData)}
        </div>
      </section>
    `;

    document.getElementById('btnBuscarSrv').addEventListener('click', () => {
      state.search = document.getElementById('srvSearch').value.trim();
      state.page = 1;
      load();
    });
    container.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => { state.page = Number(b.dataset.page); load(); }));

    document.getElementById('formCrearServicio').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await apiRequest('/servicios', {
          method: 'POST',
          body: {
            nombre: fd.get('nombre'),
            descripcion: fd.get('descripcion'),
            precio: Number(fd.get('precio')),
            duracion_minutos: Number(fd.get('duracion_minutos')),
          },
        });
        showToast('Servicio creado.');
        load();
      } catch (err) { showToast(err.message, 'error'); }
    });

    container.querySelectorAll('[data-edit-srv]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const nuevoPrecio = prompt(`Nuevo precio para "${btn.dataset.nombre}":`, btn.dataset.precio);
        if (nuevoPrecio === null) return;
        try {
          await apiRequest(`/servicios/${btn.dataset.editSrv}`, {
            method: 'PUT',
            body: { precio: Number(nuevoPrecio) },
          });
          showToast('Servicio actualizado.');
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });

    container.querySelectorAll('[data-del-srv]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar este servicio?')) return;
        try {
          await apiRequest(`/servicios/${btn.dataset.delSrv}`, { method: 'DELETE' });
          showToast('Servicio eliminado.');
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  };
  await load();
}

export async function renderProductosAdminPage(container) {
  let state = { search: '', page: 1 };

  const load = async () => {
    const res = await apiRequest(`/productos?search=${encodeURIComponent(state.search)}&page=${state.page}&per_page=8`);
    const pageData = res.data;
    const rows = pageData.data || pageData || [];

    container.innerHTML = `
      <section class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">Inventario</span>
            <h1 class="text-2xl font-black uppercase text-white font-heading">Productos</h1>
          </div>
          <div class="flex gap-2">
            <input id="prodSearch" value="${escapeHtml(state.search)}" placeholder="Buscar producto..." class="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white" />
            <button id="btnBuscarProd" class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white">Buscar</button>
          </div>
        </div>

        <form id="formCrearProducto" class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <input name="nombre" required placeholder="Nombre producto" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <input name="descripcion" placeholder="Descripción" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <input type="number" step="0.01" name="precio" required placeholder="Precio ($)" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <input type="number" name="stock" required value="10" placeholder="Stock" class="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          <button type="submit" class="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase">Agregar</button>
        </form>

        <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-4 overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-[10px] uppercase text-zinc-400 border-b border-zinc-800">
              <tr><th class="py-2 px-2">Producto</th><th class="py-2 px-2">Precio</th><th class="py-2 px-2">Stock</th><th class="py-2 px-2 text-right">Acciones</th></tr>
            </thead>
            <tbody class="divide-y divide-zinc-800/80">
              ${rows.map(p => `
                <tr>
                  <td class="py-3 px-2 flex items-center gap-3">
                    ${p.imagen ? `<img src="${escapeHtml(p.imagen)}" class="h-10 w-14 rounded-lg object-cover border border-zinc-800" />` : '<div class="h-10 w-14 rounded-lg bg-zinc-900 flex items-center justify-center">🧴</div>'}
                    <div>
                      <p class="font-bold text-white">${escapeHtml(p.nombre)}</p>
                      <p class="text-[11px] text-zinc-400">${escapeHtml(p.descripcion || '')}</p>
                    </div>
                  </td>
                  <td class="py-3 px-2 font-bold text-red-400">$${Number(p.precio).toFixed(2)}</td>
                  <td class="py-3 px-2 font-bold ${p.stock <= 5 ? 'text-red-400' : 'text-emerald-400'}">${p.stock} uds</td>
                  <td class="py-3 px-2 text-right space-x-1.5 whitespace-nowrap">
                    <button data-edit-prod="${p.id}" data-stock="${p.stock}" data-nombre="${escapeHtml(p.nombre)}" class="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-white font-bold">Stock</button>
                    <button data-del-prod="${p.id}" class="px-2.5 py-1 rounded bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold">Eliminar</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${renderPagination(pageData)}
        </div>
      </section>
    `;

    document.getElementById('btnBuscarProd').addEventListener('click', () => { state.search = document.getElementById('prodSearch').value.trim(); state.page = 1; load(); });
    container.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => { state.page = Number(b.dataset.page); load(); }));

    document.getElementById('formCrearProducto').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await apiRequest('/productos', {
          method: 'POST',
          body: { nombre: fd.get('nombre'), descripcion: fd.get('descripcion'), precio: Number(fd.get('precio')), stock: Number(fd.get('stock')) },
        });
        showToast('Producto agregado.');
        load();
      } catch (err) { showToast(err.message, 'error'); }
    });

    container.querySelectorAll('[data-edit-prod]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const nuevoStock = prompt(`Nuevo stock para "${btn.dataset.nombre}":`, btn.dataset.stock);
        if (nuevoStock === null) return;
        try {
          await apiRequest(`/productos/${btn.dataset.editProd}`, { method: 'PUT', body: { stock: Number(nuevoStock) } });
          showToast('Stock actualizado.');
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });

    container.querySelectorAll('[data-del-prod]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar este producto?')) return;
        try {
          await apiRequest(`/productos/${btn.dataset.delProd}`, { method: 'DELETE' });
          showToast('Producto eliminado.');
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  };
  await load();
}

export async function renderCitasAdminPage(container) {
  let state = { search: '', estado: '', page: 1 };

  const load = async () => {
    const params = new URLSearchParams({ search: state.search, estado: state.estado, page: String(state.page), per_page: '10' });
    const res = await apiRequest(`/citas?${params.toString()}`);
    const pageData = res.data;
    const rows = pageData.data || [];

    container.innerHTML = `
      <section class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">Operación Diaria</span>
            <h1 class="text-2xl font-black uppercase text-white font-heading">Citas y Reservaciones</h1>
          </div>
          <div class="flex flex-wrap gap-2">
            <input id="citaSearch" value="${escapeHtml(state.search)}" placeholder="Buscar cliente o barbero..." class="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white" />
            <select id="citaEstadoFilter" class="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white">
              <option value="">Todos los estados</option>
              <option value="pendiente" ${state.estado === 'pendiente' ? 'selected' : ''}>pendiente</option>
              <option value="confirmada" ${state.estado === 'confirmada' ? 'selected' : ''}>confirmada</option>
              <option value="en_proceso" ${state.estado === 'en_proceso' ? 'selected' : ''}>en_proceso</option>
              <option value="completada" ${state.estado === 'completada' ? 'selected' : ''}>completada</option>
              <option value="cancelada" ${state.estado === 'cancelada' ? 'selected' : ''}>cancelada</option>
            </select>
            <button id="btnBuscarCitas" class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white">Filtrar</button>
          </div>
        </div>

        <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-4 overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-[10px] uppercase text-zinc-400 border-b border-zinc-800">
              <tr><th class="py-2 px-2">Fecha/Hora</th><th class="py-2 px-2">Cliente</th><th class="py-2 px-2">Barbero</th><th class="py-2 px-2">Servicio</th><th class="py-2 px-2">Estado</th><th class="py-2 px-2 text-right">Cambiar Estado</th></tr>
            </thead>
            <tbody class="divide-y divide-zinc-800/80">
              ${rows.map(c => `
                <tr>
                  <td class="py-3 px-2 font-mono text-zinc-300">${escapeHtml(c.fecha)} ${(c.hora_inicio || '').slice(0,5)}</td>
                  <td class="py-3 px-2 font-bold text-white">${escapeHtml(c.cliente?.name || 'N/A')}</td>
                  <td class="py-3 px-2 text-zinc-300">${escapeHtml(c.barbero?.name || 'N/A')}</td>
                  <td class="py-3 px-2 text-zinc-300">${escapeHtml(c.servicio?.nombre || 'N/A')}</td>
                  <td class="py-3 px-2"><span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-bold uppercase">${escapeHtml(c.estado)}</span></td>
                  <td class="py-3 px-2 text-right space-x-1 whitespace-nowrap">
                    ${['pendiente', 'confirmada', 'en_proceso'].includes(c.estado) ? `
                      <button data-estado-id="${c.id}" data-nuevo="completada" class="px-2 py-1 rounded bg-emerald-900/60 hover:bg-emerald-700 text-emerald-200 font-bold">Completar</button>
                      <button data-estado-id="${c.id}" data-nuevo="cancelada" class="px-2 py-1 rounded bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold">Cancelar</button>
                    ` : '<span class="text-zinc-500 text-[10px]">Cerrada</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${renderPagination(pageData)}
        </div>
      </section>
    `;

    document.getElementById('btnBuscarCitas').addEventListener('click', () => {
      state.search = document.getElementById('citaSearch').value.trim();
      state.estado = document.getElementById('citaEstadoFilter').value;
      state.page = 1;
      load();
    });
    container.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => { state.page = Number(b.dataset.page); load(); }));
    container.querySelectorAll('[data-estado-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await apiRequest(`/citas/${btn.dataset.estadoId}/estado`, { method: 'PATCH', body: { estado: btn.dataset.nuevo } });
          showToast(`Cita marcada como ${btn.dataset.nuevo}.`);
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  };
  await load();
}

export async function renderBarberiasAdminPage(container) {
  const res = await apiRequest('/barberias');
  const rows = res.data || [];
  container.innerHTML = `
    <section class="space-y-6">
      <div>
        <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">Nivel 1 • SaaS Multi-Inquilino</span>
        <h1 class="text-2xl font-black uppercase text-white font-heading">Barberías Registradas</h1>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${rows.map(b => `
          <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 flex justify-between items-center gap-3">
            <div>
              <h3 class="font-black text-white">${escapeHtml(b.nombre)}</h3>
              <p class="text-xs text-zinc-400">Código: <strong class="text-red-400">${escapeHtml(b.codigo_invitacion)}</strong> • Vence: ${escapeHtml((b.fecha_vencimiento || '').slice(0,10))}</p>
            </div>
            <button data-toggle-barb="${b.id}" class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${b.estado === 'activa' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'}">
              ${escapeHtml(b.estado)}
            </button>
          </div>
        `).join('')}
      </div>
    </section>
  `;
  container.querySelectorAll('[data-toggle-barb]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await apiRequest(`/barberias/${btn.dataset.toggleBarb}/estado`, { method: 'PATCH' });
        showToast('Estado de barbería actualizado.');
        renderBarberiasAdminPage(container);
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}
