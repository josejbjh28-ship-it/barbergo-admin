import { apiRequest } from '../services/api.js';
import { escapeHtml, showToast } from '../components/Layout.js';

export async function renderImagenesPage(container) {
  const load = async () => {
    const res = await apiRequest('/imagenes');
    const items = res.data || [];

    container.innerHTML = `
      <section class="space-y-6">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest text-red-500 font-heading">Almacenamiento Externo</span>
          <h1 class="text-2xl font-black uppercase text-white font-heading">Imágenes en Cloudinary</h1>
          <p class="text-xs text-zinc-400 mt-1">Sube imágenes a Cloudinary, asócialas a servicios/productos/perfiles, reemplázalas o elimínalas del servidor externo.</p>
        </div>

        <form id="formSubirCloudinary" class="bg-[#18181B] border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Archivo de Imagen *</label>
            <input type="file" name="imagen" accept="image/png,image/jpeg,image/webp" required class="w-full text-xs text-zinc-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:text-white" />
          </div>
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">Tipo de Entidad</label>
            <select name="entidad_tipo" class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white">
              <option value="general">General</option>
              <option value="servicio">Servicio</option>
              <option value="producto">Producto</option>
              <option value="perfil">Perfil</option>
              <option value="galeria">Galería Barbero</option>
            </select>
          </div>
          <div>
            <label class="block text-[10px] uppercase text-zinc-400 font-bold mb-1">ID de Entidad (opcional)</label>
            <input type="number" name="entidad_id" placeholder="Ej. 1" class="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white" />
          </div>
          <button type="submit" id="btnSubirImg" class="py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase">Subir a Cloudinary</button>
        </form>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${items.length ? items.map(img => `
            <div class="bg-[#18181B] border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between">
              <a href="${escapeHtml(img.url)}" target="_blank">
                <img src="${escapeHtml(img.url)}" class="h-44 w-full object-cover bg-black" />
              </a>
              <div class="p-4 space-y-2 text-xs">
                <div class="flex justify-between items-center">
                  <span class="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-bold uppercase text-red-400">${escapeHtml(img.entidad_tipo)} ${img.entidad_id ? `#${img.entidad_id}` : ''}</span>
                  <span class="text-[10px] font-mono text-zinc-500">${escapeHtml(img.formato || '')}</span>
                </div>
                <p class="text-[10px] font-mono text-zinc-400 break-all">${escapeHtml(img.public_id)}</p>
                <div class="flex gap-2 pt-2 border-t border-zinc-800">
                  <label class="flex-1 text-center py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold cursor-pointer">
                    Reemplazar
                    <input type="file" data-replace-img="${img.id}" accept="image/png,image/jpeg,image/webp" class="hidden" />
                  </label>
                  <button data-delete-img="${img.id}" class="flex-1 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold">Eliminar</button>
                </div>
              </div>
            </div>
          `).join('') : '<p class="text-zinc-500 text-sm col-span-full">Aún no hay imágenes subidas en Cloudinary. Sube la primera arriba.</p>'}
        </div>
      </section>
    `;

    document.getElementById('formSubirCloudinary').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('btnSubirImg');
      btn.disabled = true;
      btn.textContent = 'Subiendo...';
      try {
        await apiRequest('/imagenes', { method: 'POST', body: new FormData(e.target), isFormData: true });
        showToast('Imagen subida a Cloudinary y guardada en BD.');
        load();
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Subir a Cloudinary';
      }
    });

    container.querySelectorAll('[data-replace-img]').forEach(inp => {
      inp.addEventListener('change', async () => {
        if (!inp.files?.length) return;
        const fd = new FormData();
        fd.append('imagen', inp.files[0]);
        try {
          await apiRequest(`/imagenes/${inp.dataset.replaceImg}/reemplazar`, { method: 'POST', body: fd, isFormData: true });
          showToast('Imagen reemplazada en Cloudinary.');
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });

    container.querySelectorAll('[data-delete-img]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar esta imagen de Cloudinary y de la base de datos?')) return;
        try {
          await apiRequest(`/imagenes/${btn.dataset.deleteImg}`, { method: 'DELETE' });
          showToast('Imagen eliminada de Cloudinary.');
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  };
  await load();
}
