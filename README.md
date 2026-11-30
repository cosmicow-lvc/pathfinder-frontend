# MS Pathfinder Frontend

Frontend React + TypeScript + Apollo Client para el sistema de gestión y optimización de transporte MS Pathfinder.

## Desarrollo local

```bash
npm ci
npm run dev
```

Por defecto, el proyecto puede usar datos simulados mediante `.env`:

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

Dentro de Kubernetes, configura `VITE_GRAPHQL_URL` según el servicio o Ingress del BFF, por ejemplo:

```text
VITE_GRAPHQL_URL=http://bff-gateway.pathfinder:3000/graphql
VITE_USE_MOCKS=false
```

## Variables de entorno

Las variables se generan en `/usr/share/nginx/html/env-config.js` al iniciar el contenedor. La misma imagen puede ejecutarse en modo mock o conectarse al BFF sin recompilar.

## Kubernetes

Nginx expone el puerto `80` y el endpoint `/health` sirve para `livenessProbe` y `readinessProbe`. El despliegue debe crear los recursos en el namespace `pathfinder`.
