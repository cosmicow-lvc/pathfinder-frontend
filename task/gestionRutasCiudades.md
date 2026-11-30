Implementa la vista y operaciones GraphQL para la **Gestión de Ciudades y Rutas** (`src/pages/RutasCiudadesPage.tsx`) de **MS Pathfinder**, respetando `contracts/schema.graphql` y agregando los handlers correspondientes en `src/mocks/mockLink.ts`.

### Operaciones GraphQL exactas del contrato
- **Ciudades:**
  - Query `cities(pais: String): [City!]!` (`id`, `nombre`, `pais`, `region`)
  - Mutation `createCity(input: CityInput!): City!` (`nombre`, `pais`, `region`) — `[ADMIN]`
  - Mutation `updateCity(id: ID!, input: CityInput!): City!` (`nombre`, `pais`, `region`) — `[ADMIN]`
  - Mutation `deleteCity(id: ID!): Boolean!` — `[ADMIN]`
- **Rutas:**
  - Query `rutas(inicioId: ID, destinoId: ID): [Ruta!]!` (`id`, `inicio { id, nombre, pais, region }`, `destino { id, nombre, pais, region }`)
  - Mutation `createRuta(input: RutaInput!): Ruta!` (`inicioId`, `destinoId`) — `[ADMIN]`
  - Mutation `deleteRuta(id: ID!): Boolean!` — `[ADMIN]`
  - *(Nota: el schema GraphQL NO tiene `updateRuta`; las rutas solo se crean o eliminan).*

### Requerimientos de UI y lógica
1. **Organización de la vista:**
   - Dos pestañas claras: **Rutas** y **Ciudades**.
2. **Sección Ciudades:**
   - Filtro por `pais` conectado al argumento `pais` de `cities` y búsqueda por texto.
   - Tabla con columnas: `Nombre`, `Región`, `País` y `Acciones` (solo visibles si `isAdmin === true`).
   - Modal/formulario para **Crear Ciudad** y **Editar Ciudad** (`CityInput`).
   - Botón **Eliminar** con modal de confirmación (`ConfirmModal`) que ejecute `deleteCity` y actualice la caché de Apollo.
3. **Sección Rutas:**
   - Filtros por **Ciudad de Origen (`inicioId`)** y **Ciudad de Destino (`destinoId`)** conectados a `rutas`.
   - Tabla/tarjetas mostrando `Origen (Nombre, Región)` -> `Destino (Nombre, Región)` y botón eliminar para administradores.
   - Formulario/Modal para **Crear Ruta** validando en frontend que `inicioId !== destinoId`.
4. **Handlers en `src/mocks/mockLink.ts`:**
   - Implementar `cities`, `createCity`, `updateCity`, `deleteCity`, `rutas`, `createRuta` y `deleteRuta` persistiendo cambios en `localStorage`.
   - Simular las mismas validaciones de `ms-rutas`: devolver `BAD_REQUEST` si `inicioId === destinoId`, `BAD_REQUEST` (equivalente a `CONFLICT`) si la ruta o ciudad ya existe, o si se intenta eliminar una ciudad/ruta referenciada por registros activos.

Implementa `src/graphql/rutas.ts`, `src/pages/RutasCiudadesPage.tsx` y actualiza `src/mocks/mockLink.ts`.