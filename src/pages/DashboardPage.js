import { apiRequest } from '../services/api.js';
import { escapeHtml } from '../components/Layout.js';

export async function renderDashboardPage(container) {
  container.innerHTML = '<p class="text-xs text-zinc-400">Cargando indicadores del sistema...</p>';
  try {
    const res = await apiRequest('/admin/dashboard');
    const { nivel_usuario, resumen, citas_recientes, usuarios_recientes } = res.data;

    const cards = [
      { label: 'Usuarios Totales', val: resumen.total_usuarios, sub: `${resumen.usuarios_activos} activos`, color: 'text-white' },
      { label: 'Citas Activas', val: resumen.citas_pendientes, sub: `${resumen.total_citas} totales`, color: 'text-amber-400' },
      { label: 'Ingresos Reales', val: `$${Number(resumen.ingresos_reales).toFixed(2)}`, sub: `Proyectado: $${Number(resumen.ingresos_proyectados).toFixed(2)}`, color: 'text-emerald-400' },
      { label: 'Servicios / Productos', val: `${resumen.total_servicios} / ${resumen.total_productos}`, sub: `${resumen.productos_bajo_stock} bajo stock`, color: 'text-red-400' },
      { label: 'Imágenes Cloudinary', val: resumen.total_imagenes_externas, sub: 'Almacenamiento externo', color: 'text-sky-400' },
      { label: 'Calificación Promedio', val: resumen.calificacion_promedio ? `★ ${resumen.calificacion_promedio}` : 'N/A', sub: `${resumen.total_barberos} barberos`, color: 'text-amber-300' },
    ];

    container.innerHTML = `
      <section class="space-y-6">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">${escapeHtml(nivel_usuario)}</span>
            <h1 class="text-2xl font-black uppercase text-white font-heading">Panel Administrativo</h1>
          </div>
          <div class="flex flex-wrap gap-2 text-xs">
            <a href="#/usuarios" class="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 font-bold">+ Usuarios</a>
            <a href="#/servicios" class="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 font-bold">+ Servicios</a>
            <a href="#/imagenes" class="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold">+ Cloudinary</a>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${cards.map(c => `
            <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5">
              <p class="text-[11px] uppercase font-bold text-zinc-400">${c.label}</p>
              <p class="text-2xl font-black mt-1 font-heading ${c.color}">${c.val}</p>
              <p class="text-[11px] text-zinc-500 mt-1">${c.sub}</p>
            </div>
          `).join('')}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 space-y-3">
            <h2 class="text-sm font-black uppercase text-white font-heading">Citas Recientes</h2>
            <div class="divide-y divide-zinc-800 text-xs">
              ${citas_recientes.length ? citas_recientes.map(c => `
                <div class="py-2.5 flex justify-between items-center gap-2">
                  <div>
                    <p class="font-bold text-white">${escapeHtml(c.cliente?.name || 'Cliente')} &bull; ${escapeHtml(c.servicio?.nombre || '')}</p>
                    <p class="text-zinc-400">${escapeHtml(c.fecha)} ${escapeHtml((c.hora_inicio || '').slice(0,5))} • Barbero: ${escapeHtml(c.barbero?.name || '')}</p>
                  </div>
                  <span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-bold uppercase text-zinc-300">${escapeHtml(c.estado)}</span>
                </div>
              `).join('') : '<p class="text-zinc-500 py-3">Sin citas recientes.</p>'}
            </div>
          </div>

          <div class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 space-y-3">
            <h2 class="text-sm font-black uppercase text-white font-heading">Usuarios Recientes</h2>
            <div class="divide-y divide-zinc-800 text-xs">
              ${usuarios_recientes.length ? usuarios_recientes.map(u => `
                <div class="py-2.5 flex justify-between items-center gap-2">
                  <div>
                    <p class="font-bold text-white">${escapeHtml(u.name)}</p>
                    <p class="text-zinc-400">${escapeHtml(u.email)}</p>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.activo ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}">${escapeHtml(u.rol)}</span>
                </div>
              `).join('') : '<p class="text-zinc-500 py-3">Sin usuarios.</p>'}
            </div>
          </div>
        </div>
      </section>
    `;
  } catch (err) {
    container.innerHTML = `<p class="text-red-400 text-sm">${escapeHtml(err.message)}</p>`;
  }
}
