Actúa como un desarrollador Frontend Senior especializado en React, TypeScript y GraphQL. Necesito inicializar la arquitectura base del repositorio `frontend` para el sistema de gestión y optimización de transporte **MS Pathfinder**. Revisa lo que hay e incluye lo que falta.

### Contexto técnico y arquitectura
- El frontend se comunica **exclusivamente** con `bff-gateway` (NestJS) mediante GraphQL sobre HTTP (`VITE_GRAPHQL_URL`, por defecto `http://localhost:3000/graphql`).
- Stack requerido: **Vite + React + TypeScript**, **Apollo Client** (`@apollo/client`, `graphql`), **React Router** (`react-router-dom`) y **Tailwind CSS** (o CSS modular limpio) para una interfaz moderna y responsiva.

### Requerimientos de implementación
1. **Estructura modular de carpetas en `src/`:**
   - `src/apollo/`: configuración de `ApolloClient`, links (`HttpLink`, `authLink`, `errorLink`) y caché `InMemoryCache`.
   - `src/types/`: interfaces y enums en TypeScript estrictamente tipados según `contracts/schema.graphql` (`BusStatus`, `OptimizationCriteria`, `User`, `Role`, `AuthPayload`, `City`, `Ruta`, `Travel`, `Driver`, `Bus`, `OptimizationResult` y todos los `Input`).
   - `src/graphql/`: queries y mutations organizadas por dominio (`auth.ts`, `rutas.ts`, `buses.ts`, `travels.ts`, `optimizer.ts`).
   - `src/context/`: `AuthContext` y `NotificationContext` (toasts globales).
   - `src/components/`: componentes reutilizables (`Layout`, `Navbar`, `ProtectedRoute`, `StatusBadge`, `ConfirmModal`, `ToastContainer`).
   - `src/pages/`: vistas principales (`LoginPage`, `OptimizePage`, `TravelsPage`, `RutasCiudadesPage`, `BusesConductoresPage`).
   - `src/utils/`: formateadores de duración (`400 min` -> `6h 40m`), moneda, días de la semana (`1` = Lun ... `7` = Dom) y generador de UUID v4.

2. **Configuración de Apollo Client y trazabilidad (`contracts/errors.md`):**
   - **Headers en cada request (`setContext`):**
     - `Authorization: Bearer <accessToken>` si existe token en `localStorage`.
     - `x-correlation-id`: generar un UUID v4 único (`crypto.randomUUID()`) en cada petición HTTP hacia el BFF.
   - **Manejo global de errores (`onError`):**
     - Leer `graphQLErrors[0].message` y `graphQLErrors[0].extensions` (`code` y `correlationId`).
     - Mapear los códigos `BAD_REQUEST`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `SERVICE_UNAVAILABLE`, `TIMEOUT` e `INTERNAL_SERVER_ERROR` a notificaciones visuales claras en español que muestren el mensaje y, de forma discreta, el `correlationId` para soporte.
     - Si el código es `UNAUTHENTICATED` (y no es la operación `login` o `refreshToken`), intentar renovar el token con `refreshToken` o disparar el cierre de sesión automático.

3. **Layout base y navegación:**
   - Barra de navegación lateral o superior con enlaces a:
     - **Optimizar Ruta** (`/optimize`)
     - **Viajes (Travels)** (`/travels`)
     - **Rutas y Ciudades** (`/rutas-ciudades`)
     - **Buses y Conductores** (`/buses-conductores`)
   - Mostrar en la cabecera el nombre del usuario autenticado, su rol (`ADMIN` o `USER`) y un botón de **Cerrar sesión**.
   - Configurar archivo `.env.example` con `VITE_GRAPHQL_URL=http://localhost:3000/graphql`.

Genera el árbol de archivos completo, el `package.json`, la configuración de Apollo Client, los tipos de TypeScript y el `Layout` con las rutas placeholder listas para conectar las vistas.