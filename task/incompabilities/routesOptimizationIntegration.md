### PROMPT 5 — Integrar correctamente el optimizador de rutas

Actúa como un desarrollador senior especializado en GraphQL, NestJS y sistemas de optimización.
Implementa las instrucciones de `task/allprompts.md`
Necesito verificar y corregir la integración de `OptimizePage.tsx` con el módulo `McpOptimizer` del BFF.

### Inspecciona

- `contracts/schema.graphql`.
- El módulo `mcp-optimizer`.
- Sus resolvers y servicios.
- Las comunicaciones con el servidor MCP.
- Los tipos e inputs del optimizador.
- `src/graphql/optimizer.ts`.
- `src/pages/OptimizePage.tsx`.
- `src/types/OptimizationResult`.
- `src/mocks/mockLink.ts`.

### Objetivo

Conectar el frontend con la operación real de optimización expuesta por el BFF.

### Requisitos

1. Utiliza exclusivamente las operaciones declaradas en el contrato GraphQL.
2. Envía los parámetros de origen, destino y criterio de optimización según el contrato real.
3. Respeta los tipos y enums definidos por el backend.
4. Muestra el resultado que devuelve el BFF.
5. Presenta las alternativas únicamente si el backend las devuelve.
6. Muestra la justificación del optimizador únicamente si viene en la respuesta.
7. Gestiona estados de carga, errores y respuestas vacías.
8. Muestra el identificador de correlación cuando exista un error.
9. Respeta los permisos de acceso.
10. Conserva el modo mock.

### Restricciones importantes

- No implementes un algoritmo de optimización en React para reemplazar el servicio MCP.
- No inventes resultados ni justificaciones.
- No alteres el criterio solicitado por el usuario.
- No cambies el contrato sin justificarlo.
- Si el servicio MCP no está disponible, informa claramente el error.

### Pruebas

Comprueba:

- Solicitud de optimización válida.
- Parámetros inválidos.
- Respuesta sin alternativas.
- Error del servicio MCP.
- Timeout o indisponibilidad.
- Respuesta correcta y visualización de resultados.
- Comportamiento en modo mock.

Al finalizar, documenta el flujo completo desde React hasta el servicio MCP y de regreso.