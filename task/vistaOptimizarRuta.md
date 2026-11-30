Implementa la vista principal **“Optimizar Ruta”** (`src/pages/OptimizePage.tsx`) de **MS Pathfinder**, conectada a la query `optimizeRoute` del BFF y con simulación inteligente en `src/mocks/mockLink.ts` para probar toda la experiencia mientras `bff-gateway` y `mcp-optimizer` no estén levantados.

### Contrato GraphQL exacto (`contracts/schema.graphql`)
- **Query:** `optimizeRoute(input: OptimizeRouteInput!): OptimizationResult!`
- **Input (`OptimizeRouteInput`):**
  - `inicioId: ID!` (requerido)
  - `destinoId: ID!` (requerido)
  - `criterio: OptimizationCriteria = BALANCED` (`CHEAPEST`, `FASTEST`, `BALANCED`)
- **Respuesta (`OptimizationResult`):**
  - `recommended: Travel!`
  - `justificacion: String!` (explicación en español generada por el MCP/Claude)
  - `alternativas: [Travel!]!` (hasta 3 viajes alternativos ordenados de mejor a peor)

### Requerimientos de UI y experiencia de usuario
1. **Panel de configuración de búsqueda:**
   - Selectores de **Ciudad de Origen (`inicioId`)** y **Ciudad de Destino (`destinoId`)** cargados desde `cities`, más botón para invertir origen/destino. Validar que `inicioId !== destinoId`.
   - Selector visual tipo tarjetas (radio cards) para `OptimizationCriteria`:
     - **Equilibrado (`BALANCED`)**: "Mejor relación entre precio y tiempo de viaje".
     - **Más Económico (`CHEAPEST`)**: "La tarifa más baja disponible".
     - **Más Rápido (`FASTEST`)**: "El menor tiempo de traslado".
   - Botón **“Optimizar Ruta con IA”** usando `useLazyQuery` (`fetchPolicy: 'network-only'`).

2. **Estado de carga especializado:**
   - Mostrar animación y mensaje informativo: *"Consultando viajes disponibles y evaluando la mejor opción con IA..."*, deshabilitando el botón mientras carga.

3. **Visualización de resultados (`OptimizationResult`):**
   - **Tarjeta destacada “Viaje Recomendado”:**
     - Badge superior `RECOMENDADO` + criterio aplicado.
     - Ruta (`inicio.nombre` -> `destino.nombre`), Costo (`costo` + `divisa`), Duración (`duracionMinutos` formateado), Hora de salida (`horaSalida`), Días de operación y datos del Bus (`patente`, `empresa`, `driver.nombre`).
     - **Bloque destacado de Justificación:** caja visual diferenciada con ícono de asistente/IA mostrando `result.justificacion`.
   - **Sección “Otras Alternativas Evaluadas” (`result.alternativas`):**
     - Si `alternativas.length > 0`, renderizar tarjetas comparativas mostrando la diferencia de precio y minutos respecto al viaje recomendado (ej. `+$3.000 CLP` o `-45 min`).
   - **Manejo de errores:**
     - Si no hay viajes activos entre esas ciudades (`NOT_FOUND` o `BAD_REQUEST`) o ocurre `TIMEOUT` / `SERVICE_UNAVAILABLE`, mostrar un estado vacío/error claro invitando a probar otra ruta o crear viajes en `/travels`.

4. **Handler `optimizeRoute` en `src/mocks/mockLink.ts`:**
   - Simular latencia de IA (~1.2 segundos).
   - Filtrar en la base mock los `travels` activos (`activo === true`) cuya ruta coincida con `inicioId` y `destinoId`.
   - Si no hay candidatos, devolver error GraphQL `NOT_FOUND` ("No hay viajes activos disponibles entre las ciudades seleccionadas").
   - Si hay divisas mezcladas, devolver `BAD_REQUEST` ("Los viajes deben tener la misma divisa").
   - Ordenar los candidatos según `criterio` (`CHEAPEST` por menor `costo`, `FASTEST` por menor `duracionMinutos`, `BALANCED` por puntaje normalizado costo + duración), seleccionar el primero como `recommended`, hasta 3 siguientes como `alternativas`, y redactar una `justificacion` detallada y natural en español comparando costo, duración, horario y bus frente a las alternativas.

Implementa `src/graphql/optimizer.ts`, `src/pages/OptimizePage.tsx` y actualiza `src/mocks/mockLink.ts`.