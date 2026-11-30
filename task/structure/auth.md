Implementa el módulo completo de **Autenticación, Manejo de Sesión y Control de Acceso por Roles (RBAC)** en el frontend de **MS Pathfinder**, siguiendo `contracts/schema.graphql` e incluyendo los resolvers simulados en `src/mocks/mockLink.ts` para trabajar sin `bff-gateway`.

### Contrato GraphQL de Auth a utilizar
- **Mutations:**
  - `login(input: LoginInput!): AuthPayload!` (`email`, `password`)
  - `register(input: RegisterInput!): AuthPayload!` (`email`, `nombre`, `password`)
  - `refreshToken(refreshToken: String!): AuthPayload!`
  - `logout: Boolean!`
- **Queries:**
  - `me: User!` (`id`, `email`, `nombre`, `activo`, `roles { id, nombre, descripcion }`, `createdAt`)
- **Tipos:** `AuthPayload` devuelve `{ accessToken, refreshToken, expiresAt, user }`.

### Requerimientos funcionales
1. **`AuthContext` (`src/context/AuthContext.tsx`):**
   - Almacenar y sincronizar en `localStorage`: `accessToken`, `refreshToken`, `expiresAt` y `user`.
   - Al montar la aplicación, si existe `accessToken`, ejecutar `me` (`fetchPolicy: 'network-only'`) para validar la sesión; si falla o expiró, intentar `refreshToken` y si vuelve a fallar, limpiar almacenamiento y redirigir a `/login`.
   - Exponer: `user`, `isAuthenticated`, `isAdmin` (verificando si `user.roles` contiene `'admin'` o `'ADMIN'`), `isLoading`, `login()`, `register()` y `logout()`.
   - En `logout()`, ejecutar mutation `logout`, limpiar `localStorage`, limpiar caché de Apollo (`client.clearStore()`) y navegar a `/login`.

2. **Pantalla de Login y Registro (`src/pages/LoginPage.tsx`):**
   - Formulario con pestañas entre **Iniciar Sesión** (`login`) y **Crear Cuenta** (`register`).
   - Validaciones en cliente: email válido, contraseña mínimo 6 caracteres en registro y nombre requerido.
   - Si `VITE_USE_MOCKS === 'true'`, mostrar una caja de acceso rápido con credenciales de prueba para probar ambos perfiles sin fricción:
     - **Admin:** `admin@pathfinder.cl` / `admin123` (rol `admin`, acceso completo CRUD).
     - **Usuario:** `user@pathfinder.cl` / `user123` (rol `user`, solo lectura y optimización de rutas).
   - Redirigir a `/optimize` tras autenticarse.

3. **Rutas protegidas y permisos por rol (`src/components/ProtectedRoute.tsx`):**
   - Proteger las rutas privadas redirigiendo a `/login` si `!isAuthenticated`.
   - Crear helper `<AdminOnly>` / `usePermissions()` para ocultar o deshabilitar acciones `[ADMIN]` cuando `isAdmin === false`.

4. **Handlers en `src/mocks/mockLink.ts`:**
   - Implementar `login`, `register`, `refreshToken`, `logout` y `me` en `mockLink.ts`.
   - Validar credenciales inválidas devolviendo `UNAUTHENTICATED` ("Credenciales inválidas") y email duplicado en `register` devolviendo `BAD_REQUEST` ("El email ya está registrado").

Implementa `src/graphql/auth.ts`, `src/context/AuthContext.tsx`, `src/components/ProtectedRoute.tsx`, `src/pages/LoginPage.tsx` y actualiza `src/mocks/mockLink.ts`.