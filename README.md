# StockEasy - MVP completo

StockEasy es una aplicacion de inventario para tiendas pequenas con frontend React, backend Node/Express en TypeScript y base de datos MySQL.

## Que incluye

- Frontend independiente en `frontend/`.
- Backend Express API en `backend/src`.
- Autenticacion JWT con `POST /api/auth/login` y `POST /api/auth/register`.
- Persistencia real de datos en MySQL.
- Tablas reales: `users`, `products`, `movements`.
- Gestion de productos y movimientos desde el backend.
- Alertas de stock bajo y reporte de inventario.
- SweetAlert2 para notificaciones en el frontend.

## Como ejecutar

### Backend

```powershell
cd backend
npm install
copy .env.example .env
# Ajusta .env si tu usuario/contrasena de MySQL son distintos
npm run seed-admin
npm run dev
```

Para compilar y ejecutar la version de produccion:

```powershell
cd backend
npm run build
npm start
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Luego abre la URL que indique Vite.

Si cambias `PORT` en `backend/.env`, actualiza tambien `VITE_BACKEND_URL` en `frontend/.env`.

## Base de datos (XAMPP / MySQL)

1. Abre phpMyAdmin o la consola MySQL.
2. Ejecuta `backend/sql/create_db.sql`.
3. Copia `backend/.env.example` a `backend/.env` y configura tus credenciales.
4. Ejecuta `npm run seed-admin` desde `backend/` para crear el usuario administrador.

Si ya tenias una base creada antes de separar categorias y proveedores, ejecuta tambien:

```text
backend/sql/migrate_categories_suppliers.sql
```

## Usuario administrador

- Email: `admin@stockeasy.com`
- Contrasena: `123456`

## Estructura del backend

```text
backend/
  src/
    config/
    middleware/
    models/
    routes/
    services/
    seedAdmin.ts
    server.ts
  sql/
  package.json
  tsconfig.json
```

`backend/dist/` se genera con `npm run build`.

## Endpoints principales

- `GET /api/health`
- `GET /api/status`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/me`
- `GET /api/categories`
- `POST /api/categories`
- `GET /api/suppliers`
- `POST /api/suppliers`
- `GET /api/products`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `DELETE /api/products`
- `GET /api/movements`
- `POST /api/movements`
- `DELETE /api/movements`

## Notas importantes

- El frontend mantiene solo el token JWT en `localStorage`.
- Todos los productos y movimientos se solicitan al backend.
- La funcionalidad de limpiar movimientos y reiniciar inventario ya esta disponible.
