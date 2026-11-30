Implementa la vista y operaciones GraphQL para la **Gestión de Ciudades y Rutas** (`src/pages/RutasCiudadesPage.tsx`) de **MS Pathfinder**, respetando estrictamente `contracts/schema.graphql`.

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
  - *(Nota importante: el schema GraphQL NO tiene `updateRuta`; las rutas solo se crean o eliminan).*

### Requerimientos de UI y lógica
1. **Organización de la vista:**
   - Dividir la pantalla en dos pestañas o secciones claras: **Rutas** y **Ciudades**.
2. **Sección Ciudades:**
   - Barra de búsqueda/filtro por texto local y filtro por `pais` conectado al argumento `pais` de `cities`.
   - Tabla con columnas: `Nombre`, `Región`, `País` y `Acciones` (solo visibles si `isAdmin === true`).
   - Modal o formulario para **Crear Ciudad** y **Editar Ciudad** (reutilizando el formulario con `CityInput`).
   - Botón **Eliminar** con modal de confirmación (`ConfirmModal`) que ejecute `deleteCity` y actualice la caché de Apollo.
3. **Sección Rutas:**
   - Filtros por **Ciudad de Origen (`inicioId`)** y **Ciudad de Destino (`destinoId`)** conectados a la query `rutas`.
   - Tabla/tarjetas mostrando `Origen (Nombre, Región)` -> `Destino (Nombre, Región)` y botón eliminar para administradores.
   - Formulario/Modal para **Crear Ruta** con selectores de ciudad origen y ciudad destino. Validar en el frontend que `inicioId !== destinoId` antes de enviar la mutation (mostrando alerta si son iguales) y manejar errores `BAD_REQUEST` o `CONFLICT` (ruta duplicada) del BFF.

Implementa `src/graphql/rutas.ts` y `src/pages/RutasCiudadesPage.tsx` con estados de carga, vacío y manejo de errores.