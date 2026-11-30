Prepara el repositorio `frontend` de **MS Pathfinder** para su contenedorización en Docker y despliegue en Kubernetes (namespace `pathfinder`), cumpliendo con las tareas de orquestación del proyecto:
- Dockerfile multi-stage con build de Vite/Node y runtime ligero con **Nginx**.
- Archivo `.dockerignore` optimizado.
- Configuración de variables de entorno en **tiempo de ejecución** (`VITE_GRAPHQL_URL` y `VITE_USE_MOCKS`) para que la misma imagen Docker funcione hoy de forma autónoma con mocks (`VITE_USE_MOCKS=true`) y mañana se conecte al BFF en Kubernetes (`VITE_USE_MOCKS=false`, `VITE_GRAPHQL_URL=http://bff-gateway:3000/graphql` o Ingress) sin recompilar.

### Requerimientos técnicos
1. **`Dockerfile` (Multi-stage):**
   - **Etapa 1 (`builder`):** usar `node:20-alpine`, `WORKDIR /app`, copiar `package.json` y `package-lock.json`, ejecutar `npm ci`, copiar el código fuente y ejecutar `npm run build` generando `/app/dist`.
   - **Etapa 2 (`runner`):** usar `nginx:1.27-alpine`, limpiar `/usr/share/nginx/html`, copiar `/app/dist` desde `builder`, copiar `nginx.conf` a `/etc/nginx/conf.d/default.conf` y copiar `docker-entrypoint.sh` con permisos de ejecución (`chmod +x`).
   - Exponer el puerto `80`.

2. **`nginx.conf`:**
   - Escuchar en el puerto `80`.
   - Soporte SPA para React Router (`location / { try_files $uri $uri/ /index.html; }`) evitando 404 al recargar rutas como `/travels` o `/optimize`.
   - Endpoint `/health` que responda `200 OK` (`return 200 'ok'; add_header Content-Type text/plain;`) para `livenessProbe` y `readinessProbe` de Kubernetes.
   - Compresión `gzip` y caché para `/assets/`, deshabilitando caché para `index.html` y `env-config.js`.

3. **Inyección de configuración en runtime (`docker-entrypoint.sh` + `index.html`):**
   - Crear `docker-entrypoint.sh` que genere `/usr/share/nginx/html/env-config.js` con:
     ```js
     window.__ENV__ = {
       VITE_GRAPHQL_URL: "${VITE_GRAPHQL_URL:-http://localhost:3000/graphql}",
       VITE_USE_MOCKS: "${VITE_USE_MOCKS:-true}"
     };
     ```
     y luego ejecute `exec nginx -g "daemon off;"`.
   - Incluir `<script src="/env-config.js"></script>` en `index.html` y crear un helper `src/config/env.ts` que lea primero `window.__ENV__` y haga fallback a `import.meta.env`.

4. **`.dockerignore` y `README.md`:**
   - Crear `.dockerignore` excluyendo `node_modules`, `dist`, `.git`, `.gitignore`, `.env*`, `coverage`, `*.log` y archivos de IDE.
   - Documentar en `README.md`:
     - Ejecución en desarrollo local (`npm run dev`).
     - Build de imagen Docker (`docker build -t pathfinder-frontend:latest .`).
     - Prueba autónoma sin BFF (`docker run --rm -p 3001:80 -e VITE_USE_MOCKS=true pathfinder-frontend:latest`).
     - Ejecución conectada al BFF real (`docker run --rm -p 3001:80 -e VITE_USE_MOCKS=false -e VITE_GRAPHQL_URL=http://localhost:3000/graphql pathfinder-frontend:latest`).

Genera `Dockerfile`, `nginx.conf`, `docker-entrypoint.sh`, `.dockerignore`, `src/config/env.ts`, las actualizaciones a `index.html` y `src/apollo/client.ts`, y el `README.md`.