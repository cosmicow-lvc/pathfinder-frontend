Actúa como un desarrollador Frontend Senior especializado en React, TypeScript y GraphQL. Necesito inicializar la arquitectura base del repositorio `frontend` para el sistema de gestión y optimización de transporte **MS Pathfinder**.

### Contexto importante
- El frontend se comunica **exclusivamente** con `bff-gateway` (NestJS) mediante GraphQL (`VITE_GRAPHQL_URL`, por defecto `http://localhost:3000/graphql`).
- **Como `bff-gateway` aún no está disponible**, debes implementar una capa de **Mock Apollo Link** activable mediante `VITE_USE_MOCKS=true` que intercepte las operaciones GraphQL en la capa de transporte de Apollo Client, devolviendo respuestas tipadas y errores idénticos a `contracts/schema.graphql` y `contracts/errors.md`, sin modificar los hooks (`useQuery`/`useMutation`) de las vistas.

### Requerimientos de implementación
1. **Estructura modular de carpetas en `src/`:**
   - `src/apollo/`: configuración de `ApolloClient`, links (`errorLink`, `authLink`, y selección condicional entre `mockLink` cuando `VITE_USE_MOCKS === 'true'` o `HttpLink` cuando es `'false'`) y caché `InMemoryCache`.
   - `src/mocks/`:
     - `seedData.ts`: datos iniciales realistas persistidos en `localStorage` (bajo clave `pathfinder_mock_db`) para usuarios, roles (`admin`, `user`), ciudades chilenas (Coquimbo, La Serena, Valparaíso, Santiago), rutas, conductores, buses y viajes (`travels`).
     - `mockLink.ts`: un `ApolloLink` personalizado que lee `operation.operationName`, `operation.variables`, el header `Authorization` y el header `x-correlation-id`, simula latencia de red (300-600 ms), valida permisos `[ADMIN]` devolviendo error GraphQL `FORBIDDEN` si un usuario sin rol `admin` intenta ejecutar mutaciones protegidas, y devuelve errores con el formato exacto de `contracts/errors.md`:
       `{ errors: [{ message: "...", extensions: { code: "...", correlationId } }] }`.
   - `src/types/`: interfaces y enums en TypeScript estrictamente tipados según `contracts/schema.graphql` (`BusStatus`, `OptimizationCriteria`, `User`, `Role`, `AuthPayload`, `City`, `Ruta`, `Travel`, `Driver`, `Bus`, `OptimizationResult` y todos los `Input`).
   - `src/graphql/`: queries y mutations organizadas por dominio (`auth.ts`, `rutas.ts`, `buses.ts`, `travels.ts`, `optimizer.ts`).
   - `src/context/`: `AuthContext` y `NotificationContext` (toasts globales).
   - `src/components/`: componentes reutilizables (`Layout`, `Navbar`, `ProtectedRoute`, `StatusBadge`, `ConfirmModal`, `ToastContainer`, y un banner discreto `MockModeBanner` visible solo cuando `VITE_USE_MOCKS === 'true'` con botón para resetear los datos de prueba).
   - `src/pages/`: vistas principales (`LoginPage`, `OptimizePage`, `TravelsPage`, `RutasCiudadesPage`, `BusesConductoresPage`).
   - `src/utils/`: formateadores de duración (`400 min` -> `6h 40m`), moneda, días de la semana (`1` = Lun ... `7` = Dom) y generador de UUID v4.

2. **Configuración de Apollo Client y trazabilidad (`contracts/errors.md`):**
   - **Headers en cada request (`setContext`):**
     - `Authorization: Bearer <accessToken>` si existe token en `localStorage`.
     - `x-correlation-id`: generar un UUID v4 único (`crypto.randomUUID()`) en cada petición.
   - **Manejo global de errores (`onError`):**
     - Leer `graphQLErrors[0].message` y `graphQLErrors[0].extensions` (`code` y `correlationId`).
     - Mapear `BAD_REQUEST`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `SERVICE_UNAVAILABLE`, `TIMEOUT` e `INTERNAL_SERVER_ERROR` a notificaciones visuales claras en español que muestren el mensaje y, de forma discreta, el `correlationId`.

3. **Layout base y navegación:**
   - Barra de navegación con enlaces a: **Optimizar Ruta** (`/optimize`), **Viajes (Travels)** (`/travels`), **Rutas y Ciudades** (`/rutas-ciudades`) y **Buses y Conductores** (`/buses-conductores`).
   - Mostrar en la cabecera el nombre del usuario autenticado, su rol (`ADMIN` o `USER`) y botón **Cerrar sesión**.
   - Archivo `.env.example` con:
     ```env
     VITE_GRAPHQL_URL=http://localhost:3000/graphql
     VITE_USE_MOCKS=true
     ```

Genera el árbol de archivos completo, `package.json`, configuración de Apollo Client, tipos TypeScript, `seedData.ts`, `mockLink.ts` base y el `Layout` con rutas placeholder.