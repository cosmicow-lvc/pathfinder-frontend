### PROMPT 7 — Auditoría final y pruebas de integración

Actúa como un QA Engineer y desarrollador senior especializado en pruebas de integración GraphQL.
Implementa las instrucciones de `task/allprompts.md`

Ya se realizaron correcciones en `pathfinder-bff-gateway` y `pathfinder-frontend`.

Necesito verificar que ambos proyectos sean compatibles y estén preparados para integrarse.

### 1. Contrato GraphQL

Compara:

- `contracts/schema.graphql`.
- Resolvers del BFF.
- Documentos GraphQL del frontend.
- Tipos TypeScript.
- Operaciones de `mockLink.ts`.

Comprueba que no existan:

- Queries inexistentes.
- Mutations inexistentes.
- Campos que no devuelve el backend.
- Argumentos incorrectos.
- Tipos incompatibles.
- Enums diferentes.
- Operaciones simuladas que no existan en producción.

### 2. Autenticación

Prueba:

- Login.
- Registro.
- Recuperación de sesión.
- Renovación de token.
- Logout.
- Acceso sin token.
- Token inválido.
- Acceso de ADMIN.
- Acceso de USER.

### 3. Dominios

Comprueba todas las operaciones que realmente estén disponibles para:

- Ciudades.
- Rutas.
- Buses.
- Conductores.
- Viajes.
- Optimización.

No marques como exitosa una funcionalidad que todavía dependa de un microservicio inexistente o no disponible.

### 4. Errores

Comprueba que el frontend pueda manejar:

- BAD_REQUEST.
- UNAUTHENTICATED.
- FORBIDDEN.
- NOT_FOUND.
- SERVICE_UNAVAILABLE.
- TIMEOUT.
- INTERNAL_SERVER_ERROR.

Verifica también la propagación del `x-correlation-id`.

### 5. Infraestructura

Comprueba:

- Build del frontend.
- Build del BFF.
- Lint.
- Tests unitarios.
- Tests de integración disponibles.
- Comunicación HTTP GraphQL.
- CORS.
- Variables de entorno.
- Docker Compose.

### 6. Modo mock

Ejecuta el frontend con `VITE_USE_MOCKS=true` y comprueba que pueda funcionar sin el BFF.

Verifica que el modo mock no dependa accidentalmente de servicios reales.

### 7. Modo real

Ejecuta el frontend con `VITE_USE_MOCKS=false`.

Comprueba la comunicación con el BFF y registra las dependencias externas que deban estar activas.

### 8. Informe final

Entrega una tabla con:

- Prueba.
- Resultado.
- Estado: aprobado, fallido o bloqueado.
- Evidencia.
- Problema encontrado.

No inventes resultados de pruebas ni afirmes que ejecutaste comandos que no ejecutaste.

Si una prueba no puede realizarse por falta de una dependencia externa, marca el resultado como bloqueado e indica qué se necesita.

No agregues nuevas funcionalidades durante esta etapa. Primero identifica y reporta los problemas; corrige únicamente los errores directamente relacionados con la integración y documenta cada modificación.