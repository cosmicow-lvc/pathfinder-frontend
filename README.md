# MS Pathfinder Frontend

Frontend React + TypeScript + Apollo Client para el sistema de gestión y optimización de transporte MS Pathfinder.

## Desarrollo local

```bash
npm ci
npm run dev
```

El proyecto puede usar datos simulados mediante `.env` para desarrollo local:

```env
VITE_GRAPHQL_URL=http://localhost:3000/graphql
VITE_USE_MOCKS=true
```

Credenciales de prueba:

- Admin: `admin@pathfinder.cl` / `admin123`
- Usuario: `user@pathfinder.cl` / `user123`

## Construcción Docker

```bash
docker build -t pathfinder-frontend:latest .
```

### Ejecución autónoma sin BFF

```bash
docker run --rm -p 3001:80 \
  -e VITE_USE_MOCKS=true \
  pathfinder-frontend:latest
```

Abre `http://localhost:3001`.

### Ejecución conectada al BFF real

```bash
docker run --rm -p 3001:80 \
  -e VITE_USE_MOCKS=false \
  -e VITE_GRAPHQL_URL=http://localhost:3000/graphql \
  pathfinder-frontend:latest
```

Dentro de Kubernetes, usa una URL pública o un host reenviado al puerto del BFF desde el navegador. El nombre DNS interno `bbf-gateway.pathfinder:3000` no es accesible directamente desde el navegador. Por ejemplo, con port-forward:

```powershell
kubectl port-forward -n pathfinder svc/bbf-gateway 3000:3000
kubectl port-forward -n pathfinder svc/pathfinder-frontend 3001:3001
```

Configura entonces:

```text
VITE_GRAPHQL_URL=http://localhost:3000/graphql
VITE_USE_MOCKS=false
```

## Variables de entorno

| Variable | Ejemplo | Uso |
|---|---|---|
| `VITE_GRAPHQL_URL` | `http://localhost:3000/graphql` | URL accesible desde el navegador para el BFF |
| `VITE_USE_MOCKS` | `true` o `false` | `true` usa MockLink; `false` usa HttpLink |

Las variables se generan en `/usr/share/nginx/html/env-config.js` al iniciar el contenedor. La misma imagen puede ejecutarse en modo mock o conectarse al BFF sin recompilar.

## Ejecución con Docker Compose

Desde `pathfinder-infra`:

```powershell
docker compose -f docker-compose.yml -f docker-compose.build.yml build
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d
```

Servicios publicados:

- Frontend: `http://localhost:3001`
- BFF: `http://localhost:3000/graphql`
- Kafka UI: `http://localhost:8088`

El frontend usa `http://localhost:3000/graphql`, no nombres internos como `bbf-gateway:3000`. Las direcciones `kafka:29092` y otros nombres internos son exclusivos de las comunicaciones entre contenedores.

Para desarrollar con mocks sin el BFF:

```powershell
docker run --rm -p 3001:80 -e VITE_USE_MOCKS=true pathfinder-frontend:latest
```

## Kubernetes

Nginx expone el puerto `80` y el endpoint `/health` sirve para `livenessProbe` y `readinessProbe`. El despliegue debe crear los recursos en el namespace `pathfinder`.
