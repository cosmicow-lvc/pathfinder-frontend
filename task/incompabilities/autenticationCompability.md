### PROMPT 2 — Corregir y unificar autenticación entre frontend y BFF

Actúa como un desarrollador senior especializado en NestJS, GraphQL, autenticación y Apollo Client.
Implementa las instrucciones de `task/allprompts.md`
Necesito corregir la integración del módulo de autenticación entre `pathfinder-bff-gateway` y `pathfinder-frontend`.

Antes de modificar código, inspecciona:

- `contracts/schema.graphql`.
- `src/auth/auth.resolver.ts`.
- `src/auth/auth.guard.ts`.
- Los servicios y tipos del cliente gRPC de autenticación.
- `src/graphql/auth.ts` del frontend.
- `src/context/AuthContext.tsx`.
- `src/mocks/mockLink.ts`.

### Objetivo

Conseguir que el frontend pueda:

1. Iniciar sesión.
2. Registrar usuarios.
3. Mantener una sesión válida.
4. Recuperar los datos del usuario autenticado.
5. Renovar el token cuando corresponda.
6. Cerrar sesión.
7. Aplicar correctamente los permisos según el rol.

### Problema que debes verificar

El frontend utiliza una operación `me` para recuperar al usuario autenticado.

Comprueba si `me` está declarada en el esquema GraphQL y si existe un resolver que la implemente.

Si no existe:

- Evalúa si puede implementarse de forma segura utilizando el usuario que `AuthGuard` ya adjunta a `request.user`.
- No consultes información del usuario mediante datos enviados por el frontend.
- No confíes en un ID de usuario proporcionado por el cliente para identificar la sesión.
- Si la implementación requiere modificar el contrato GraphQL, actualiza también los documentos y tipos del frontend.

### Requisitos

- Mantén la comunicación con el servicio de autenticación mediante el cliente gRPC existente.
- No implementes autenticación paralela dentro del BFF.
- Respeta los decoradores `Public` y `Roles`.
- Mantén la validación de tokens y los errores `UNAUTHENTICATED` y `FORBIDDEN`.
- Asegúrate de que el frontend envíe `Authorization: Bearer <accessToken>`.
- Mantén el `x-correlation-id`.
- No guardes contraseñas ni credenciales en el frontend.
- No guardes secretos en el repositorio.

### Sesión en frontend

Revisa la lógica de `AuthContext` y corrige:

- Recuperación de sesión al iniciar la aplicación.
- Renovación de tokens.
- Limpieza de sesión cuando la renovación falla.
- Sincronización de `user` con el usuario retornado por el BFF.
- Limpieza de la caché de Apollo al cerrar sesión.
- Redirección a `/login` cuando corresponda.

No asumas que el backend utiliza cookies o refresh tokens de una manera determinada: comprueba primero el contrato real.

### Modo mock

Conserva `VITE_USE_MOCKS=true`.

Los mocks deben implementar el mismo contrato que el BFF, incluyendo los errores y roles.

Las credenciales de prueba deben existir únicamente en modo mock y nunca deben utilizarse como credenciales reales.

### Validaciones

Ejecuta las pruebas disponibles y comprueba:

- Login exitoso.
- Login fallido.
- Registro.
- Recuperación del usuario autenticado.
- Token inválido o expirado.
- Renovación de sesión.
- Logout.
- Acceso de ADMIN.
- Acceso de USER.

Al finalizar, informa qué archivos modificaste, qué pruebas ejecutaste y qué limitaciones dependen del servicio gRPC de autenticación.