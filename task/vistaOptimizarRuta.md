Implementa la vista principal de inteligencia artificial **“Optimizar Ruta”** (`src/pages/OptimizePage.tsx`) de **MS Pathfinder**, conectada a la query `optimizeRoute` del BFF (que orquesta datos de rutas/buses y consulta al servidor `mcp-optimizer` impulsado por Claude).

### Contrato GraphQL exacto (`contracts/schema.graphql`)
- **Query:** `optimizeRoute(input: OptimizeRouteInput!): OptimizationResult!`
- **Input (`OptimizeRouteInput`):**
  - `inicioId: ID!` (requerido)
  - `destinoId: ID!` (requerido)
  - `criterio: OptimizationCriteria = BALANCED`
- **Enum `OptimizationCriteria`:**
  - `BALANCED` (Equilibrado: mejor balance entre costo y duración)
  - `CHEAPEST` (Más económico: prioriza menor costo)
  - `FASTEST` (Más rápido: prioriza menor duración)
- **Respuesta (`OptimizationResult`):**
  - `recommended: Travel!` (objeto `Travel` completo con `ruta`, `bus`, `costo`, `divisa`, `duracionMinutos`, `horaSalida`, `diasOperacion`)
  - `justificacion: String!` (explicación generada en español por el MCP/Claude)
  - `alternativas: [Travel!]!` (hasta 3 viajes alternativos ordenados de mejor a peor)

### Requerimientos de UI y experiencia de usuario
1. **Panel de configuración de búsqueda:**
   - Selector de **Ciudad de Origen (`inicioId`)** y **Ciudad de Destino (`destinoId`)** cargados desde `cities`, más un botón rápido para invertir origen/destino. Validar que `inicioId !== destinoId`.
   - Selector visual tipo tarjetas (radio cards) para `OptimizationCriteria`:
     - **Equilibrado (`BALANCED`)**: "Mejor relación entre precio y tiempo de viaje".
     - **Más Económico (`CHEAPEST`)**: "La tarifa más baja disponible".
     - **Más Rápido (`FASTEST`)**: "El menor tiempo de traslado".
   - Botón **“Optimizar Ruta con IA”** (usar `useLazyQuery` con `fetchPolicy: 'network-only'` para ejecutar solo al presionar el botón).

2. **Estado de carga especializado:**
   - Dado que el BFF consulta a `mcp-optimizer` y este invoca a Claude con herramientas de análisis (timeout hasta 25 segundos), mostrar un estado de carga claro con animación y mensaje informativo: *"Consultando viajes disponibles y evaluando la mejor opción con IA..."*, deshabilitando el botón mientras carga.

3. **Visualización de resultados (`OptimizationResult`):**
   - **Tarjeta destacada “Viaje Recomendado”:**
     - Badge superior `RECOMENDADO` con el criterio aplicado.
     - Ruta (`inicio.nombre` -> `destino.nombre`), Costo (`costo` + `divisa`), Duración (`duracionMinutos` formateado), Hora de salida (`horaSalida`), Días de operación y datos del Bus (`patente`, `empresa`, `driver.nombre`).
     - **Bloque destacado de Justificación:** caja visual diferenciada con ícono de asistente/IA mostrando textualmente `result.justificacion`.
   - **Sección “Otras Alternativas Evaluadas” (`result.alternativas`):**
     - Si `alternativas.length > 0`, renderizar tarjetas comparativas mostrando la diferencia de precio y minutos respecto al viaje recomendado (ej. `+$3.000 CLP` o `-45 min`).
   - **Manejo de casos borde y errores:**
     - Si el BFF responde `NOT_FOUND` o `BAD_REQUEST` (por ejemplo, no hay viajes activos entre esas ciudades o las divisas están mezcladas) o `TIMEOUT` / `SERVICE_UNAVAILABLE`, mostrar un mensaje claro en la vista invitando al usuario a probar otra combinación de ciudades o revisar los viajes disponibles.

Implementa `src/graphql/optimizer.ts` y `src/pages/OptimizePage.tsx`.