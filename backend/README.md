# DataPulse Backend (Microservicios)

Backend de DataPulse remodelado en una arquitectura de microservicios basada en NestJS. Cada servicio se empaqueta con Docker, se registra en Eureka para descubrimiento automático y se expone a través de un API Gateway unificado. MongoDB sirve como base de datos compartida por servicio (con colecciones independientes).

## 🗂️ Servicios

| Servicio        | Puerto (por defecto) | Función principal                                                                                               | Rutas expuestas                    |
| --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| API Gateway     | 3000                 | Orquesta todas las peticiones HTTP, realiza proxy dinámico vía Eureka y aplica configuración CORS.              | `/api/*`                           |
| Auth Service    | 3001                 | Autenticación JWT, registro/inicio de sesión, gestión de usuarios y roles.                                      | `/api/auth`, `/api/users`          |
| Dataset Service | 3002                 | Gestión de datasets, dashboards y utilidades de análisis automático de archivos.                                | `/api/datasets`, `/api/dashboards` |
| Eureka Server   | 8761                 | Catálogo de servicios. Los microservicios se registran y actualizan su estado.                                  | Consola web en `/`                 |
| MongoDB         | 27017                | Almacena la información persistente. Cada servicio usa su propia base (`datapulse-auth`, `datapulse-datasets`). | Mongo shell                        |

> Todos los servicios (excepto Eureka y MongoDB) son aplicaciones NestJS 11 con validación global, CORS y health check en `/api/health`.

## 📦 Requisitos previos

- Docker Desktop 4.x con soporte para Docker Compose v3.8.
- Node.js 20+ si deseas ejecutar los servicios en modo local (fuera de Docker).
- pnpm o npm para instalar dependencias locales.

## 📁 Estructura relevante

```
backend/
├─ docker-compose.yml
├─ .dockerignore
├─ services/
│  ├─ api-gateway/
│  ├─ auth-service/
│  └─ dataset-service/
└─ docker-help.md
```

Cada carpeta dentro de `services/` contiene su propio `package.json`, `Dockerfile`, configuración de Nest y variables de entorno.

## 🔧 Variables de entorno

Las variables se leen desde los valores definidos en `docker-compose.yml`. Puedes sobreescribirlas creando un archivo `.env` en `backend/` o exportándolas antes de levantar los contenedores.

| Variable                               | Uso                                                                      | Servicios                  |
| -------------------------------------- | ------------------------------------------------------------------------ | -------------------------- |
| `JWT_SECRET`                           | Clave compartida para firmar tokens JWT.                                 | Auth, Dataset, API Gateway |
| `JWT_EXPIRATION`                       | Tiempo de expiración del JWT (ej. `24h`).                                | Auth, Dataset              |
| `CORS_ORIGIN`                          | Lista de orígenes permitidos (coma separada, `*` para todos).            | Todos los Nest services    |
| `FILE_MAX_SIZE` / `FILE_PREVIEW_LIMIT` | Límites para análisis y previsualización de datasets.                    | Dataset Service            |
| `MONGODB_URI`                          | Únicamente al ejecutar en local; en Docker se usa el hostname `mongodb`. | Auth, Dataset              |
| `SERVICE_*` y `EUREKA_*`               | Identidad y localización del cliente en Eureka.                          | Auth, Dataset, Gateway     |

> El API Gateway expone `/health` sin prefijo para facilitar los health checks externos. Las rutas de negocio continúan bajo `/api/*`.

## 💻 Desarrollo local sin Docker

1. Arranca MongoDB y Eureka con Docker para evitar instalaciones locales complejas:

```bash
docker-compose up -d mongodb eureka-server
```

2. Instala dependencias y lanza cada servicio con hot reload:

```bash
cd services/<service-name>
npm install
npm run start:dev
```

3. Si ejecutas fuera de Docker, define variables clave antes de iniciar (ejemplo auth-service en Windows):

```bash
set PORT=3001
set MONGODB_URI=mongodb://localhost:27017/datapulse-auth
set EUREKA_HOST=localhost
npm run start:dev
```

> En Linux/macOS reemplaza `set` por `export` antes de ejecutar `npm run start:dev`.

4. Ejecuta las pruebas unitarias desde la carpeta del servicio:

```bash
npm test
```

## 🧭 Rutas principales (vía Gateway)

| Ruta                       | Método                | Descripción                              |
| -------------------------- | --------------------- | ---------------------------------------- |
| `/api/auth/register`       | POST                  | Registro de usuarios con retorno de JWT. |
| `/api/auth/login`          | POST                  | Inicio de sesión.                        |
| `/api/auth/me`             | GET                   | Perfil del usuario autenticado.          |
| `/api/users`               | GET/POST/PATCH/DELETE | Administración de usuarios (solo admin). |
| `/api/datasets`            | CRUD                  | Gestión de datasets del usuario.         |
| `/api/datasets/:id/upload` | POST                  | Subida de CSV/XLSX para análisis rápido. |
| `/api/dashboards`          | CRUD                  | Configuración y consulta de dashboards.  |

## 🛠️ Solución de problemas

- **Servicio no aparece en Eureka**: revisa logs del servicio (`docker-compose logs -f auth-service`) y confirma conectividad con `EUREKA_HOST`.
- **Gateway responde 502**: espera a que el servicio se registre en Eureka y valida su health (`/api/health`).
- **Errores de MongoDB en local**: usa `MONGODB_URI=mongodb://localhost:27017/<db>` al iniciar cada servicio.
- **Bcrypt falla al compilar**: instala toolchain nativo (en Docker ya viene con `python3`, `make`, `g++`). En Windows, usa WSL o build tools.

---

Cualquier cambio en la arquitectura debe reflejarse aquí y en `docker-compose.yml` para mantener la malla consistente.
