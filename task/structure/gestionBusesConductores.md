Implementa la vista y operaciones GraphQL para la **Gestión de Buses y Conductores** (`src/pages/BusesConductoresPage.tsx`) de **MS Pathfinder**, ajustándote a `contracts/schema.graphql` e implementando los mocks en `src/mocks/mockLink.ts`.

### Operaciones GraphQL exactas del contrato
- **Conductores (Drivers):**
  - Query `drivers: [Driver!]!` (`id`, `nombre`, `telefono`, `rut`, `activo`)
  - Mutation `createDriver(input: DriverInput!): Driver!` (`nombre`, `telefono`, `rut`) — `[ADMIN]`
- **Buses:**
  - Query `buses(estado: BusStatus): [Bus!]!` (`id`, `patente`, `empresa`, `estado`, `updatedAt`, `driver { id, nombre, telefono, rut, activo }`)
  - Mutation `createBus(input: BusInput!): Bus!` (`patente`, `empresa`, `driverId`) — `[ADMIN]`
  - Mutation `changeBusStatus(id: ID!, estado: BusStatus!): Bus!` — `[ADMIN]`
  - Enum `BusStatus`: `ACTIVO`, `EN_MANTENCION`, `INACTIVO`.
  - *(Nota: según `schema.graphql`, la edición en buses se realiza mediante `changeBusStatus` y no existen mutaciones de borrado físico para buses ni conductores).*

### Requerimientos de UI y lógica
1. **Panel Flota de Buses:**
   - Filtro superior por `estado` (`TODOS`, `ACTIVO`, `EN_MANTENCION`, `INACTIVO`) conectado a `buses(estado)`.
   - Tabla con: `Patente`, `Empresa`, `Conductor Asignado (Nombre y RUT)`, `Estado` (badge: verde `ACTIVO`, ámbar `EN_MANTENCION`, rojo `INACTIVO`), `Última actualización` y `Cambiar Estado`.
   - **Cambio de estado (`changeBusStatus`):** para `ADMIN`, selector o botones de acción rápida. Si se cambia desde `ACTIVO` a `EN_MANTENCION` o `INACTIVO`, mostrar modal de confirmación advirtiendo que, por el evento `bus.status.changed`, **todos los viajes asociados a este bus se desactivarán automáticamente**.
   - **Modal Crear Bus (`createBus`):** campos `patente` (normalizada a mayúsculas), `empresa` y selector de `driverId` poblado desde `drivers`.
2. **Panel Conductores:**
   - Tabla con `Nombre`, `RUT`, `Teléfono` y estado (`Activo` / `Inactivo`).
   - **Modal Crear Conductor (`createDriver`):** campos `nombre`, `rut` (validación de formato chileno `12.345.678-9` o `12345678-9`) y `telefono`.
3. **Handlers en `src/mocks/mockLink.ts`:**
   - Implementar `drivers`, `createDriver`, `buses`, `createBus` y `changeBusStatus`.
   - Validar unicidad de `rut` en `createDriver` y unicidad de `patente` en `createBus` (devolviendo `BAD_REQUEST` con mensaje claro en español si se repiten).
   - **Simular evento `bus.status.changed`:** cuando `changeBusStatus` cambie el estado de un bus a `EN_MANTENCION` o `INACTIVO`, actualizar automáticamente `activo = false` en todos los `travels` del mock que usen ese `busId` (y no reactivarlos automáticamente al volver a `ACTIVO`, igual que `ms-rutas`).

Implementa `src/graphql/buses.ts`, `src/pages/BusesConductoresPage.tsx` y actualiza `src/mocks/mockLink.ts`.