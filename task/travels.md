Implementa la vista y operaciones GraphQL para la **Gestión de Viajes (Travels)** (`src/pages/TravelsPage.tsx`) de **MS Pathfinder**, respetando `contracts/schema.graphql`.

### Operaciones GraphQL exactas del contrato
- **Queries:**
  - `travels(filter: TravelFilter): [Travel!]!`
    - `TravelFilter`: `{ inicioId?: ID, destinoId?: ID, diaOperacion?: Int, soloActivos?: Boolean = true }`
    - Campos de `Travel`: `id`, `costo`, `divisa`, `duracionMinutos`, `horaSalida`, `diasOperacion`, `activo`, `createdAt`, `updatedAt`, `ruta { id, inicio { id, nombre }, destino { id, nombre } }`, `bus { id, patente, empresa, estado }`.
  - Queries auxiliares para los selectores: `cities`, `rutas`, `buses`.
- **Mutations (`[ADMIN]`):**
  - `createTravel(input: CreateTravelInput!): Travel!`
    - `CreateTravelInput`: `{ rutaId: ID!, busId: ID!, costo: Int!, divisa: String!, duracionMinutos: Int!, horaSalida: Time!, diasOperacion: [Int!]! }`
  - `updateTravel(id: ID!, input: UpdateTravelInput!): Travel!`
    - `UpdateTravelInput`: `{ costo?: Int, divisa?: String, duracionMinutos?: Int, horaSalida?: Time, diasOperacion?: [Int!], activo?: Boolean }`

### Requerimientos de UI y lógica
1. **Panel de Filtros (`TravelFilter`):**
   - Selector de **Ciudad Origen (`inicioId`)** y **Ciudad Destino (`destinoId`)** (opción "Todas").
   - Selector de **Día de operación (`diaOperacion`)**: Todos, 1 (Lunes), 2 (Martes), 3 (Miércoles), 4 (Jueves), 5 (Viernes), 6 (Sábado), 7 (Domingo).
   - Checkbox / Switch **Solo viajes activos (`soloActivos`)**, marcado en `true` por defecto.
2. **Listado de Travels:**
   - Tabla responsiva o lista de tarjetas detalladas con:
     - **Ruta:** `inicio.nombre` -> `destino.nombre`.
     - **Bus:** `bus.patente` (`bus.empresa`) + badge con su `bus.estado`.
     - **Horario y Duración:** `horaSalida` (formato `HH:mm`) y `duracionMinutos` formateado (`Xh Ym`).
     - **Días de operación:** badges compactos (`Lun`, `Mar`, `Mié`, `Jue`, `Vie`, `Sáb`, `Dom`) mapeando el array `[Int!]!`.
     - **Costo:** monto formateado con separador de miles + `divisa` (ej. `$12.000 CLP`).
     - **Estado del viaje:** `Activo` / `Inactivo`.
     - **Acciones (`[ADMIN]`):** botón **Editar** y switch rápido para activar/desactivar (`updateTravel({ activo })`).
3. **Formulario de Creación y Edición (`TravelFormModal`):**
   - **En creación (`createTravel`):**
     - Selector de **Ruta (`rutaId`)** mostrando `inicio.nombre -> destino.nombre`.
     - Selector de **Bus (`busId`)** mostrando `patente - empresa (estado)`. Mostrar advertencia visual o priorizar buses con `estado === 'ACTIVO'`, ya que el microservicio `ms-rutas` valida el bus contra `ms-buses` vía Kafka (`bus.validate`) y rechazará con `BAD_REQUEST` si el bus no está activo.
     - Inputs para `costo` (entero >= 0), `divisa` (select con `CLP`, `USD`, `PEN`, `ARS`, por defecto `CLP`), `duracionMinutos` (entero >= 1), `horaSalida` (`<input type="time" />` en formato `HH:mm`), y botones toggle multiselección para `diasOperacion` (`1` a `7`, validando que al menos 1 día esté seleccionado).
   - **En edición (`updateTravel`):**
     - Permitir modificar `costo`, `divisa`, `duracionMinutos`, `horaSalida`, `diasOperacion` y `activo` (útil para reactivar un viaje después de que un bus vuelva de mantención).

Implementa `src/graphql/travels.ts` y `src/pages/TravelsPage.tsx`.