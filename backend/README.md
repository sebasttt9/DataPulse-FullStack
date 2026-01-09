## DataPulse API (NestJS)

Backend de la plataforma **DataPulse**. Expone un API REST modular para autenticación, gestión de datasets, dashboards inteligentes y análisis automático de archivos CSV/XLSX.

### 📑 Tabla de Contenidos

- [Características principales](#características-principales)
- [Requisitos](#requisitos)
- [Variables de entorno](#variables-de-entorno)
- [Instalación](#instalación)
- [Scripts útiles](#scripts-útiles)
- [Docker (Containerización)](#-docker-containerización)
- [Arquitectura de módulos](#arquitectura-de-módulos)
- [Documentación de Endpoints](#-documentación-de-endpoints)
- [Guía Paso a Paso para Acceder](#-guía-paso-a-paso-para-acceder)
- [Sistema de Autenticación JWT](#-sistema-de-autenticación-jwt)
- [Ejemplos Completos](#-ejemplos-completos)
- [Tests](#tests)
- [Despliegue sugerido](#despliegue-sugerido)

### Características principales

- **JWT + roles (admin/analista)** mediante Passport y estrategias personalizadas.
- **Carga de datasets** con Multer en memoria, parsing con PapaParse/XLSX y persistencia en MongoDB.
- **Servicio de análisis** que detecta tipos de columnas, calcula estadísticas y propone visualizaciones.
- **Gestión de dashboards** guardados por usuario con validaciones de ownership.
- **Configuración centralizada** con `@nestjs/config` y `ConfigService`.
- **Capa común** con decoradores (`@CurrentUser`, `@Roles`), guards y utilidades de detección de tipos.

### Requisitos

- Node.js >= 18
- MongoDB (local o MongoDB Atlas)

### Variables de entorno

Crear archivo `.env` en la raíz del backend con los siguientes valores:

```env
# Server Configuration
PORT=3005
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/datapulse

# JWT Authentication
JWT_SECRET=superchangeme
JWT_EXPIRATION=24h

# File Uploads
FILE_MAX_SIZE=5242880
FILE_PREVIEW_LIMIT=50
STORAGE_TYPE=memory

# Email Configuration (Optional)
EMAIL_ENABLED=false

# Redis Configuration (Optional)
REDIS_ENABLED=false

# Security
HELMET_ENABLED=true
CORS_ENABLED=true
CORS_ORIGIN=*

# Logging
LOG_LEVEL=info
LOG_FILE_ENABLED=false
```

**Nota:** Cambia `JWT_SECRET` por un valor seguro en producción.

### Instalación

```bash
npm install
```

### Scripts útiles

```bash
npm run start:dev   # modo desarrollo con hot-reload
npm run lint        # corre ESLint
npm run test        # unit tests
npm run test:e2e    # pruebas end-to-end con Supertest
npm run build       # genera artefactos en dist/
```

## 🐳 Docker (Containerización)

El proyecto incluye configuración de Docker para ejecutar el backend junto con MongoDB en contenedores.

### Requisitos para Docker

- Docker Desktop instalado y corriendo
- Docker Compose v3.8 o superior

### Inicio rápido con Docker

1. **Construir y levantar los contenedores:**
```bash
cd backend
docker-compose up -d
```

2. **Ver los logs:**
```bash
docker-compose logs -f
```

3. **Verificar que todo esté corriendo:**
```bash
curl http://localhost:3005/api/health
```

### Comandos útiles de Docker

```bash
# Construir las imágenes
docker-compose build

# Levantar los servicios
docker-compose up -d

# Ver logs en tiempo real
docker-compose logs -f backend
docker-compose logs -f mongodb

# Detener los servicios
docker-compose down

# Detener y eliminar volúmenes (⚠️ elimina datos de MongoDB)
docker-compose down -v

# Reconstruir las imágenes
docker-compose up -d --build

# Ver el estado de los contenedores
docker-compose ps

# Ejecutar comandos dentro del contenedor del backend
docker-compose exec backend sh

# Acceder a MongoDB desde el contenedor
docker-compose exec mongodb mongosh datapulse
```

### Estructura de Docker

El `docker-compose.yml` incluye:

- **Backend**: Servicio NestJS compilado y optimizado
- **MongoDB**: Base de datos MongoDB 8.0
- **Volúmenes**: Persistencia de datos de MongoDB
- **Red interna**: Comunicación entre servicios
- **Health checks**: Verificación automática del estado

### Variables de entorno en Docker

Las variables de entorno se pueden configurar de dos formas:

1. **Archivo `.env`** (recomendado):
   Crea un archivo `.env` en la raíz del backend y Docker Compose lo leerá automáticamente.

2. **Variables del sistema**:
   Puedes sobrescribir variables específicas:
   ```bash
   JWT_SECRET=mi_secreto_super_seguro docker-compose up -d
   ```

### Configuración de MongoDB en Docker

En Docker, el backend se conecta a MongoDB usando el nombre del servicio como hostname:

```env
MONGODB_URI=mongodb://mongodb:27017/datapulse
```

Esto es automático en `docker-compose.yml`. No necesitas cambiar nada.

### Desarrollo local vs Docker

- **Desarrollo local**: Usa `npm run start:dev` y MongoDB local o Docker separado
- **Docker**: Usa `docker-compose up` para tener todo containerizado

### Solución de problemas

**El backend no se conecta a MongoDB:**
```bash
# Verificar que MongoDB esté corriendo
docker-compose ps

# Ver logs de MongoDB
docker-compose logs mongodb

# Verificar la red
docker network ls
```

**Reconstruir todo desde cero:**
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

**Limpiar todo (⚠️ elimina datos):**
```bash
docker-compose down -v
docker system prune -a
```

### Arquitectura de módulos

- `AuthModule`: registro, login, estrategia JWT, guardias y endpoints `/auth`.
- `UsersModule`: CRUD básico de usuarios con roles y hashing de contraseñas.
- `DatasetsModule`: endpoints `/datasets`, servicio de análisis automático y almacenamiento de previews.
- `DashboardsModule`: CRUD de dashboards guardados y verificación de ownership.
- `Common`: decoradores, guards, DTOs reutilizables y utilidades.

## 📚 Documentación de Endpoints

### Base URL
```
http://localhost:3005/api
```

### 🔐 Autenticación (`/api/auth`)

**No requiere autenticación**

#### `POST /api/auth/register`
Registra un nuevo usuario y devuelve un token JWT.

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "password123",
  "name": "Nombre Usuario",
  "role": "user"  // opcional: "user" o "admin", por defecto "user"
}
```

**Respuesta:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "usuario@ejemplo.com",
    "name": "Nombre Usuario",
    "role": "user"
  }
}
```

#### `POST /api/auth/login`
Inicia sesión con email y contraseña.

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "password123"
}
```

**Respuesta:** Igual que `/register`

#### `GET /api/auth/me`
Obtiene la información del usuario autenticado.

**Headers requeridos:**
```
Authorization: Bearer <token>
```

---

### 👥 Usuarios (`/api/users`)

**Requiere JWT + Rol Admin** (excepto `/me`)

#### `GET /api/users/me`
Obtiene el perfil del usuario autenticado. **Cualquier usuario autenticado puede acceder.**

**Headers:**
```
Authorization: Bearer <token>
```

#### `GET /api/users`
Lista todos los usuarios. **Solo Admin**

**Query params (opcionales):**
- `page`: número de página (default: 1)
- `limit`: elementos por página (default: 10)

#### `GET /api/users/:id`
Obtiene un usuario por ID. **Solo Admin**

#### `POST /api/users`
Crea un nuevo usuario. **Solo Admin**

**Body:**
```json
{
  "email": "nuevo@ejemplo.com",
  "password": "password123",
  "name": "Nuevo Usuario",
  "role": "user"
}
```

#### `PATCH /api/users/:id`
Actualiza un usuario. **Solo Admin**

**Body:**
```json
{
  "name": "Nombre Actualizado",
  "email": "nuevo@ejemplo.com"
}
```

#### `DELETE /api/users/:id`
Elimina un usuario. **Solo Admin**

#### `PATCH /api/users/:id/reset-password`
Resetea la contraseña de un usuario. **Solo Admin**

**Body:**
```json
{
  "password": "nuevaPassword123"
}
```

---

### 📊 Datasets (`/api/datasets`)

**Requiere JWT** - Todos los endpoints están protegidos

#### `GET /api/datasets`
Lista los datasets del usuario autenticado.

**Query params:**
- `page`: número de página (default: 1)
- `limit`: elementos por página (default: 10)

**Respuesta:**
```json
{
  "data": [...],
  "total": 10,
  "page": 1,
  "limit": 10
}
```

#### `GET /api/datasets/:id`
Obtiene un dataset específico del usuario.

#### `POST /api/datasets`
Crea un nuevo dataset.

**Body:**
```json
{
  "name": "Mi Dataset",
  "description": "Descripción del dataset"
}
```

#### `PUT /api/datasets/:id`
Actualiza un dataset.

**Body:**
```json
{
  "name": "Nombre Actualizado",
  "description": "Nueva descripción"
}
```

#### `POST /api/datasets/:id/upload`
Sube un archivo CSV o XLSX al dataset.

**Content-Type:** `multipart/form-data`

**Body:**
- `file`: archivo CSV o XLSX

#### `GET /api/datasets/:id/preview`
Obtiene una vista previa del dataset.

**Query params:**
- `limit`: número de filas a mostrar (default: 50)

**Respuesta:**
```json
{
  "data": [...],
  "columns": ["col1", "col2", ...],
  "total": 1000
}
```

#### `GET /api/datasets/:id/analyze`
Analiza el dataset (en desarrollo).

#### `GET /api/datasets/:id/insights`
Obtiene insights del dataset (en desarrollo).

#### `GET /api/datasets/:id/report`
Genera un reporte del dataset.

**Query params:**
- `format`: `json` o `pdf` (default: `json`)

#### `DELETE /api/datasets/:id`
Elimina un dataset.

---

### 📈 Dashboards (`/api/dashboards`)

**Requiere JWT** - Todos los endpoints están protegidos

#### `GET /api/dashboards`
Lista los dashboards del usuario autenticado.

**Query params:**
- `page`: número de página (default: 1)
- `limit`: elementos por página (default: 10)

#### `GET /api/dashboards/:id`
Obtiene un dashboard específico.

#### `POST /api/dashboards`
Crea un nuevo dashboard.

**Body:**
```json
{
  "name": "Mi Dashboard",
  "description": "Descripción",
  "config": { ... },
  "datasetId": "..."
}
```

#### `PUT /api/dashboards/:id`
Actualiza un dashboard.

**Body:**
```json
{
  "name": "Nombre Actualizado",
  "config": { ... }
}
```

#### `PATCH /api/dashboards/:id/share`
Comparte o hace público un dashboard.

**Body:**
```json
{
  "isPublic": true
}
```

#### `DELETE /api/dashboards/:id`
Elimina un dashboard.

---

### 🏥 Health Check (`/api/health`)

**No requiere autenticación**

#### `GET /api/health`
Verifica el estado del servidor.

**Respuesta:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-30T..."
}
```

---

## 🚀 Guía Paso a Paso para Acceder

### Paso 1: Verificar que el servidor esté corriendo

```bash
curl http://localhost:3005/api/health
```

O abre en tu navegador: `http://localhost:3005/api/health`

### Paso 2: Registrar un usuario

**Con curl:**
```bash
curl -X POST http://localhost:3005/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@ejemplo.com",
    "password": "password123",
    "name": "Usuario Test"
  }'
```

**Con Postman/Thunder Client:**
- Método: `POST`
- URL: `http://localhost:3005/api/auth/register`
- Headers: `Content-Type: application/json`
- Body (JSON):
```json
{
  "email": "test@ejemplo.com",
  "password": "password123",
  "name": "Usuario Test"
}
```

**Respuesta esperada:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "test@ejemplo.com",
    "name": "Usuario Test",
    "role": "user"
  }
}
```

### Paso 3: Guardar el token

Copia el valor de `accessToken` de la respuesta. Lo necesitarás para todas las peticiones autenticadas.

### Paso 4: Probar un endpoint protegido

**Obtener tu perfil:**
```bash
curl http://localhost:3005/api/users/me \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

**O con Postman:**
- Método: `GET`
- URL: `http://localhost:3005/api/users/me`
- Headers:
  - `Authorization: Bearer TU_TOKEN_AQUI`
  - `Content-Type: application/json`

### Paso 5: Crear un dataset

```bash
curl -X POST http://localhost:3005/api/datasets \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Primer Dataset",
    "description": "Descripción del dataset"
  }'
```

### Paso 6: Listar tus datasets

```bash
curl http://localhost:3005/api/datasets \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

---

## 🔑 Sistema de Autenticación JWT

### ¿Cómo funciona?

1. **Registro/Login:** El usuario se registra o inicia sesión y recibe un `accessToken`
2. **Uso del token:** Todas las peticiones protegidas requieren el header:
   ```
   Authorization: Bearer <token>
   ```
3. **Expiración:** El token expira según `JWT_EXPIRATION` en `.env` (por defecto 24h)
4. **Renovación:** Si el token expira, el usuario debe hacer login nuevamente

### Roles disponibles

- **`user`**: Usuario normal (puede gestionar sus propios datasets y dashboards)
- **`admin`**: Administrador (puede gestionar usuarios y todo lo demás)

### Endpoints públicos (sin autenticación)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/health`

### Endpoints protegidos (requieren JWT)

Todos los demás endpoints requieren el header `Authorization: Bearer <token>`

---

## 📝 Ejemplos Completos

### Crear un usuario admin

```bash
curl -X POST http://localhost:3005/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "admin123",
    "name": "Admin User",
    "role": "admin"
  }'
```

### Login

```bash
curl -X POST http://localhost:3005/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@ejemplo.com",
    "password": "password123"
  }'
```

### Subir un archivo CSV

```bash
curl -X POST http://localhost:3005/api/datasets/DATASET_ID/upload \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -F "file=@/ruta/al/archivo.csv"
```

### Crear un dashboard

```bash
curl -X POST http://localhost:3005/api/dashboards \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Dashboard",
    "description": "Dashboard de ejemplo",
    "datasetId": "DATASET_ID",
    "config": {
      "charts": []
    }
  }'
```

---

## ⚠️ Notas Importantes

1. **Todos los endpoints** (excepto `/auth/register`, `/auth/login` y `/health`) **requieren JWT**
2. El token debe enviarse en el header: `Authorization: Bearer <token>`
3. El token expira según `JWT_EXPIRATION` en `.env` (por defecto 24h)
4. Los datasets y dashboards están asociados al usuario que los crea
5. Solo los admins pueden gestionar usuarios
6. El puerto por defecto es `3005` (configurable en `.env`)
7. Todos los endpoints tienen el prefijo `/api`

### Tests

Los tests unitarios cubren controladores y servicios clave. Los e2e validan el health check base; extiéndelos para cubrir flujos auth/datasets cuando conectes la base real.

### Despliegue sugerido

La aplicación está lista para ejecutarse en **Railway**, **Vercel**, o cualquier plataforma Node. Recuerda:

- Configurar todas las variables de entorno en la plataforma
- Habilitar SSL/TLS para MongoDB Atlas en producción
- Cambiar `JWT_SECRET` por un valor seguro y aleatorio
- Revisar límites de tamaño en Multer según tus necesidades
- El puerto por defecto es `3005` (configurable con `PORT` en `.env`)

### MongoDB con Docker (Opción alternativa)

Si prefieres solo MongoDB en Docker (sin el backend):

```bash
docker run -d -p 27017:27017 --name mongodb -v mongodb-data:/data/db mongo:latest
```

**Recomendación:** Usa `docker-compose.yml` para tener todo containerizado junto.
