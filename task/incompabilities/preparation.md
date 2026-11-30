### PROMPT 6 — Preparar la infraestructura para ejecutar frontend y BFF juntos

Actúa como un DevOps Engineer especializado en Docker, Docker Compose, Node.js y despliegues de aplicaciones React y NestJS.
Implementa las instrucciones de `task/allprompts.md`
Necesito preparar `pathfinder-frontend` y `pathfinder-bff-gateway` para ejecutarse conjuntamente.

### Inspecciona

- Dockerfile del frontend.
- Dockerfile del BFF.
- `.dockerignore` de ambos proyectos.
- `docker-entrypoint.sh`.
- `nginx.conf`.
- `src/config/env.ts`.
- `src/apollo/links.ts`.
- `src/main.ts` del BFF.
- Variables de entorno.
- Dependencias externas del BFF: Kafka, autenticación gRPC y MCP.

### Objetivo

Crear una configuración coherente de Docker Compose que permita levantar los servicios necesarios para ejecutar MS Pathfinder.

### Requisitos

1. El frontend debe ser accesible desde el navegador.
2. El BFF debe exponer GraphQL en el puerto configurado.
3. El frontend debe utilizar `VITE_USE_MOCKS=false` cuando se conecte al BFF real.
4. La URL GraphQL debe ser accesible desde el navegador del usuario.
5. No confundas nombres DNS internos de Docker con direcciones accesibles desde el navegador.
6. Configura correctamente CORS para permitir el origen real del frontend.
7. Mantén la inyección de variables de entorno en runtime del frontend.
8. Agrega healthchecks cuando los servicios permitan comprobar su estado.
9. No marques el BFF como saludable si sus dependencias indispensables no están disponibles.
10. No agregues servicios ficticios para Kafka, gRPC o MCP.

### Arquitectura

Propón una configuración que permita:

- Frontend React servido por Nginx.
- BFF NestJS.
- Conexión con los servicios externos reales cuando estén disponibles.

Si Kafka, el servicio de autenticación gRPC o el servidor MCP no están incluidos en los repositorios, identifica qué variables, direcciones y dependencias deben proporcionarse externamente.

### Configuración de red

Distingue explícitamente:

- Comunicación entre contenedores.
- Comunicación entre navegador y frontend.
- Comunicación entre navegador y BFF.

No configures el navegador para acceder a una dirección como `http://bff-gateway:3000/graphql`, porque ese nombre de servicio normalmente solo se resuelve dentro de la red Docker.

### Entregables

- `docker-compose.yml`.
- Ajustes necesarios en los Dockerfiles.
- Ajustes de variables de entorno.
- Configuración CORS.
- Documentación de ejecución.
- Ejemplos de configuración para modo mock y modo real.

No sobrescribas configuraciones existentes sin revisarlas primero.

Al finalizar, entrega los comandos exactos para construir, iniciar, detener y revisar los logs de los servicios.