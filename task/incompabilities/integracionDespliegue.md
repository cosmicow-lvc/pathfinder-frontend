### PROMPT 5 — Configurar conexión real, CORS y despliegue

Actúa como un DevOps Engineer y desarrollador full-stack especializado en React, NestJS, Apollo Client y Docker.
Antes de continuar, implementa las instrucciones de `taks/allprompts.md`
Necesito preparar la integración real de `pathfinder-frontend` con `pathfinder-bff-gateway`.

### Paso 1: revisar configuración

Inspecciona:

- Variables de entorno de ambos proyectos.
- Configuración de Apollo Client.
- `VITE_USE_MOCKS`.
- URL del endpoint GraphQL.
- Configuración CORS de NestJS.
- Dockerfiles.
- Docker Compose.
- Configuración Nginx.
- Configuración runtime del frontend.

### Paso 2: conexión frontend-BFF

Configura Apollo Client para utilizar el endpoint real del BFF cuando:

`VITE_USE_MOCKS=false`

Asegúrate de que:

- Las peticiones incluyan el token de autenticación cuando corresponda.
- Se envíe `x-correlation-id`.
- Los errores GraphQL se procesen correctamente.
- La URL del BFF sea configurable.
- No existan URLs productivas hardcodeadas.

### Paso 3: CORS

Configura CORS en el BFF para permitir los orígenes definidos mediante variables de entorno.

No utilices `*` indiscriminadamente cuando se requieran credenciales.

### Paso 4: modo mock

Mantén el modo mock disponible para desarrollo.

Comprueba que:

- `VITE_USE_MOCKS=true` utilice MockLink.
- `VITE_USE_MOCKS=false` utilice HttpLink.
- No se mezclen respuestas reales y simuladas.
- El modo real no dependa de mocks.

### Paso 5: Docker

Revisa y adapta Docker Compose para permitir ejecutar frontend y BFF conjuntamente.

Distingue entre:

- Direcciones internas de Docker.
- Direcciones accesibles desde el navegador.
- Puertos publicados en el host.

No utilices nombres internos de servicios Docker como URLs para las peticiones que realiza el navegador.

No agregues dependencias externas ficticias.

### Entregables

- Variables de entorno documentadas.
- Configuración CORS.
- Configuración Apollo.
- Ajustes Docker.
- Comandos de ejecución.
- Instrucciones para modo mock y modo real.

Prueba ambos modos y registra los resultados reales.