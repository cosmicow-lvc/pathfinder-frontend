Implementa la vista y operaciones GraphQL para la **Gestión de Viajes (Travels)** (`src/pages/TravelsPage.tsx`) de **MS Pathfinder**, respetando `contracts/schema.graphql` y simulando en `src/mocks/mockLink.ts` la validación cruzada con `ms-buses`.

### Operaciones GraphQL exactas del contrato
- **Queries:**
  - `travels(filter: TravelFilter): [Travel!]!`
    - `TravelFilter`: `{ inicioId?: ID, destinoId?: ID, diaOperacion?: Int, soloActivos?: Boolean = true }`
    - Campos de `Travel`: `id`, `costo`, `divisa`, `duracionMinutos`, `horaSalida`, `diasOperacion`, `activo`, `createdAt`, `updatedAt`, `ruta { id, inicio { id, nombre }, destino { id, nombre } }`, `bus { id, patente, empresa, estado }`.
  - Queries auxiliares: `cities`, `rutas`, `buses`.
- **Mutations (`[ADMIN]`):**
  - `createTravel(input: CreateTravelInput!): Travel!`
    - `CreateTravelInput`: `{ rutaId: ID!, busId: ID!, costo: Int!, divisa: String!, duracionMinutos: Int!, horaSalida: Time!, diasOperacion: [Int!]! }`
  - `updateTravel(id: ID!, input: UpdateTravelInput!): Travel!`
    - `UpdateTravelInput`: `{ costo?: Int, divisa?: String, duracionMinutos?: Int, horaSalida?: Time, diasOperacion?: [Int!], activo?: Boolean }`

### Requerimientos de UI y lógica
1. **Panel de Filtros (`TravelFilter`):**
   - Selectores de **Ciudad Origen (`inicioId`)** y **Ciudad Destino (`destinoId`)** (opción "Todas").
   - Selector de **Día de operación (`diaOperacion`)**: Todos, 1 (Lunes) ... 7 (Domingo).
   - Switch **Solo viajes activos (`soloActivos`)**, marcado en `true` por defecto.
2. **Listado de Travels:**
   - Tabla/tarjetas mostrando: `Ruta` (`inicio.nombre -> destino.nombre`), `Bus` (`patente`, `empresa`, badge `estado`), `Horario y Duración` (`horaSalida` + `duracionMinutos` formateado), `Días de operación` (badges `Lun`..`Dom`), `Costo` (`$12.000 CLP`), `Estado` (`Activo`/`Inactivo`) y `Acciones` (`[ADMIN]`: botón Editar y switch rápido para activar/desactivar).
3. **Formulario de Creación y Edición (`TravelFormModal`):**
   - **En creación (`createTravel`):**
     - Selector de **Ruta (`rutaId`)** y selector de **Bus (`busId`)** mostrando `patente - empresa (estado)`. Advertir visualmente si un bus no está `ACTIVO`.
     - Inputs para `costo` (>= 0), `divisa` (`CLP`, `USD`, `PEN`, `ARS`, por defecto `CLP`), `duracionMinutos` (>= 1), `horaSalida` (`<input type="time" />` formato `HH:mm`), y botones toggle multiselección para `diasOperacion` (`1` a `7`, mínimo 1 día seleccionado).
   - **En edición (`updateTravel`):**
     - Permitir modificar `costo`, `divisa`, `duracionMinutos`, `horaSalida`, `diasOperacion` y `activo` (para reactivar viajes cuando un bus vuelve de mantención).
4. **Handlers en `src/mocks/mockLink.ts`:**
   - Implementar `travels` (aplicando todos los filtros de `TravelFilter`), `createTravel` y `updateTravel`.
   - **Simular `bus.validate`:** en `createTravel` (y al reactivar en `updateTravel`), verificar que el bus exista y tenga `estado === 'ACTIVO'`. Si no existe o no está activo, devolver error GraphQL `BAD_REQUEST` con mensaje `"El bus no está activo"` (idéntico a `contracts/errors.md`).

Implementa `src/graphql/travels.ts`, `src/pages/TravelsPage.tsx` y actualiza `src/mocks/mockLink.ts`.