# BarberGO GDL — Módulo Administrativo Independiente (Actividad 4.2)

Frontend administrativo **100% independiente**, ejecutándose en su propio puerto (`5173`) y conectado por HTTP + JSON + JWT a la API REST v1 de BarberGO GDL.

## Módulos incluidos
- **Autenticación Administrativa JWT (3 Niveles):** Superadministrador (`dueno_software`), Administrador (`superadmin`) y Operador (`admin`), con menú dinámico según permisos.
- **Dashboard:** métricas en tiempo real, ingresos, usuarios, citas recientes y accesos rápidos.
- **Usuarios y Roles:** registro, búsqueda por nombre/correo, paginación, edición, **activar/desactivar cuentas**, **asignación de roles** y baja lógica.
- **CRUD completo con búsqueda y paginación:** Servicios, Productos, Citas y Barberías (Nivel 1).
- **Imágenes Externas (Cloudinary):** subir, visualizar, asociar a servicios/productos/perfiles, reemplazar y eliminar directamente en Cloudinary.

## Instalación y ejecución local (Puerto 5173)

```bash
npm install
copy .env.example .env
# Configura VITE_API_URL=http://127.0.0.1:8000/api/v1 en .env
npm run dev
```

Abre en tu navegador: `http://localhost:5173`

## Despliegue en producción (Vercel / Netlify / Railway)
1. Sube esta carpeta a su propio repositorio de GitHub.
2. Importa el repositorio en **Vercel** (Framework: Vite, Build: `npm run build`, Output: `dist`).
3. Configura `VITE_API_URL=https://tu-api-en-railway.up.railway.app/api/v1`.
