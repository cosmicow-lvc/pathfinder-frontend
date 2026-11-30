Implementa la vista y operaciones GraphQL para la **Gestión de Buses y Conductores** (`src/pages/BusesConductoresPage.tsx`) de **MS Pathfinder**, ajustándote exactamente a `contracts/schema.graphql`.

### Operaciones GraphQL exactas del contrato
- **Conductores (Drivers):**
  - Query `drivers: [Driver!]!` (`id`, `nombre`, `telefono`, `rut`, `activo`)
  - Mutation `createDriver(input: DriverInput!): Driver!` (`nombre`, `telefono`, `rut`) — `[ADMIN]`
- **Buses:**
  - Query `buses(estado: BusStatus): [Bus!]!` (`id`, `patente`, `empresa`, `estado`, `updatedAt`, `driver { id, nombre, telefono, rut, activo }`)
  - Mutation `createBus(input: BusInput!): Bus!` (`patente`, `empresa`, `driverId`) — `[ADMIN]`
  - Mutation `changeBusStatus(id: ID!, estado: BusStatus!): Bus!` — `[ADMIN]`
  - Enum `BusStatus`: `ACTIVO`, `EN_MANTENCION`, `INACTIVO`.
  - *(Nota importante: según `schema.graphql`, la edición en buses se realiza mediante `changeBusStatus` y no existen mutaciones de borrado físico para buses ni conductores).*

### Requerimientos de UI y lógica
1. **Organización de la vista:**
   - Dos pestañas o paneles: **Flota de Buses** y **Conductores**.
2. **Panel Flota de Buses:**
   - Filtro superior por `estado` (`TODOS`, `ACTIVO`, `EN_MANTENCION`, `INACTIVO`) conectado a la query `buses(estado)`.
   - Tabla con columnas: `Patente`, `Empresa`, `Conductor Asignado (Nombre y RUT)`, `Estado` (badge con código de color: verde para `ACTIVO`, ámbar para `EN_MANTENCION`, rojo para `INACTIVO`), `Última actualización` y `Cambiar Estado`.
   - **Cambio de estado (`changeBusStatus`):** para usuarios `ADMIN`, incluir un selector o botones de acción rápida para cambiar el `BusStatus`. Si se cambia desde `ACTIVO` a `EN_MANTENCION` o `INACTIVO`, mostrar un modal de confirmación advirtiendo que, por arquitectura de eventos (`bus.status.changed`), **todos los viajes asociados a este bus se desactivarán automáticamente**.
   - **Modal Crear Bus (`createBus`):** campos `patente` (normalizada a mayúsculas), `empresa` y selector de `driverId` poblado desde `drivers` (mostrando `nombre - rut`). Manejar errores `CONFLICT` si la patente ya existe.
3. **Panel Conductores:**
   - Tabla con `Nombre`, `RUT`, `Teléfono` y estado (`Activo` / `Inactivo`).
   - **Modal Crear Conductor (`createDriver`):** campos `nombre`, `rut` (con validación básica de formato chileno `12.345.678-9` o `12345678-9`) y `telefono`. Manejar error `CONFLICT` si el RUT ya está registrado.

Implementa `src/graphql/buses.ts` y `src/pages/BusesConductoresPage.tsx`.