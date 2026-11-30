Prepara el repositorio `frontend` de **MS Pathfinder** para su contenedorización en Docker y despliegue en Kubernetes (namespace `pathfinder`), cumpliendo con las tareas de orquestación del proyecto:
- Dockerfile multi-stage con build de Vite/Node y runtime ligero con **Nginx**.
- Archivo `.dockerignore` optimizado.
- Configuración de variables de entorno en tiempo de ejecución para que la misma imagen Docker funcione tanto en local (`http://localhost:3000/graphql`) como dentro del clúster de Kubernetes (`kind` / Docker Desktop).

### Requerimientos técnicos
1. **`Dockerfile` (Multi-stage):**
   - **Etapa 1 (`builder`):** usar `node:20-alpine`, establecer `WORKDIR /app`, copiar `package.json` y `package-lock.json`, ejecutar `npm ci`, copiar el código fuente y ejecutar `npm run build` generando `/app/dist`.
   - **Etapa 2 (`runner`):** usar `nginx:1.27-alpine`, limpiar archivos por defecto de `/usr/share/nginx/html`, copiar `/app/dist` desde `builder`, copiar `nginx.conf` a `/etc/nginx/conf.d/default.conf` y copiar `docker-entrypoint.sh`.
   - Exponer el puerto `80`.

2. **`nginx.conf`:**
   - Escuchar en el puerto `80`.
   - Configurar soporte SPA para React Router (`location / { try_files $uri $uri/ /index.html; }`) para evitar errores 404 al recargar rutas como `/travels` o `/optimize`.
   - Agregar endpoint `/health` que responda `200 OK` (`return 200 'ok'; add_header Content-Type text/plain;`) para los `livenessProbe` y `readinessProbe` de Kubernetes.
   - Habilitar compresión `gzip` y caché para assets estáticos (`/assets/`), deshabilitando caché para `index.html` y `env-config.js`.

3. **Inyección de configuración en runtime (`docker-entrypoint.sh` + `index.html`):**
   - En Kubernetes, la URL del BFF (`VITE_GRAPHQL_URL`) se inyecta mediante `ConfigMap` / variables del `Deployment` al iniciar el contenedor, sin recompilar el bundle de Vite.
   - Crear `docker-entrypoint.sh` que genere `/usr/share/nginx/html/env-config.js` con:
     ```js
     window.__ENV__ = { VITE_GRAPHQL_URL: "${VITE_GRAPHQL_URL:-http://localhost:3000/graphql}" };
     ```
     y luego ejecute `nginx -g "daemon off;"`.
   - Incluir `<script src="/env-config.js"></script>` en `index.html` y actualizar la lectura de la URL en `src/apollo/client.ts` para priorizar `window.__ENV__?.VITE_GRAPHQL_URL || import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:3000/graphql'`.

4. **`.dockerignore` y `README.md`:**
   - Crear `.dockerignore` excluyendo `node_modules`, `dist`, `.git`, `.gitignore`, `.env*`, `coverage`, `*.log` y archivos de IDE.
   - Documentar en `README.md` los comandos para ejecutar en desarrollo (`npm run dev`), construir la imagen (`docker build -t pathfinder-frontend:latest .`) y verificar que el contenedor arranca de forma autónoma (`docker run --rm -p 3001:80 -e VITE_GRAPHQL_URL=http://localhost:3000/graphql pathfinder-frontend:latest`).

Genera los archivos `Dockerfile`, `nginx.conf`, `docker-entrypoint.sh`, `.dockerignore`, las actualizaciones a `index.html` y `src/apollo/client.ts`, y el `README.md`.