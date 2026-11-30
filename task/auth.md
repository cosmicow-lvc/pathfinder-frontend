Implementa el módulo completo de **Autenticación, Manejo de Sesión y Control de Acceso por Roles (RBAC)** en el frontend de **MS Pathfinder**, siguiendo exactamente `contracts/schema.graphql`.

### Contrato GraphQL de Auth a utilizar
- **Mutations:**
  - `login(input: LoginInput!): AuthPayload!` (`email`, `password`)
  - `register(input: RegisterInput!): AuthPayload!` (`email`, `nombre`, `password`)
  - `refreshToken(refreshToken: String!): AuthPayload!`
  - `logout: Boolean!`
- **Queries:**
  - `me: User!` (devuelve `id`, `email`, `nombre`, `activo`, `roles { id, nombre, descripcion }`, `createdAt`)
- **Tipos:** `AuthPayload` devuelve `{ accessToken, refreshToken, expiresAt, user }`.

### Requerimientos funcionales
1. **`AuthContext` (`src/context/AuthContext.tsx`):**
   - Almacenar y sincronizar en `localStorage`: `accessToken`, `refreshToken`, `expiresAt` y `user`.
   - Al montar la aplicación, si existe un `accessToken`, ejecutar la query `me` (con `fetchPolicy: 'network-only'`) para validar la sesión vigente; si falla o expiró, intentar `refreshToken` y si vuelve a fallar, limpiar el almacenamiento y redirigir a `/login`.
   - Exponer: `user`, `isAuthenticated`, `isAdmin` (booleano calculado verificando si `user.roles` contiene un rol con `nombre` igual a `'admin'` o `'ADMIN'`), `isLoading`, `login()`, `register()` y `logout()`.
   - En `logout()`, invocar la mutation `logout` en el BFF, limpiar `localStorage`, limpiar la caché de Apollo (`client.clearStore()`) y navegar a `/login`.

2. **Pantalla de Login y Registro (`src/pages/LoginPage.tsx`):**
   - Formulario limpio con pestañas o alternador entre **Iniciar Sesión** (`login`) y **Crear Cuenta** (`register`).
   - Validaciones en cliente: formato de email válido, contraseña no vacía (mínimo 6 caracteres en registro) y nombre requerido en registro.
   - Mostrar mensajes de error del BFF (por ejemplo credenciales inválidas o email ya registrado) sin exponer detalles técnicos.
   - Redirigir a `/optimize` tras autenticarse correctamente.

3. **Rutas protegidas y permisos por rol (`src/components/ProtectedRoute.tsx`):**
   - Cualquier usuario autenticado (`user` o `admin`) puede acceder a las vistas de lectura y a `optimizeRoute`.
   - En `contracts/schema.graphql`, todas las mutaciones de creación, edición, cambio de estado y eliminación tienen la marca `[ADMIN]`. Crea un componente/hook helper (`usePermissions` o `<AdminOnly>`) que oculte o deshabilite los botones de escritura cuando `isAdmin` sea `false`, evitando que un usuario estándar dispare errores `FORBIDDEN`.

Implementa `src/graphql/auth.ts`, `src/context/AuthContext.tsx`, `src/components/ProtectedRoute.tsx` y `src/pages/LoginPage.tsx`.