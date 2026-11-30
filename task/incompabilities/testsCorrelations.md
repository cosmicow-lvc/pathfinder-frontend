### PROMPT 6 — Implementar pruebas E2E y validar correlationId

Actúa como un QA Engineer senior especializado en pruebas E2E, NestJS, GraphQL, React y sistemas distribuidos.
Antes de continuar, implementa las instrucciones de `task/allprompts.md`

Necesito agregar pruebas de integración y punta a punta para `pathfinder-bff-gateway` y `pathfinder-frontend`.

### 1. Pruebas GraphQL del BFF

Prueba las operaciones disponibles en el contrato definitivo:

- Login.
- Register.
- Me.
- Logout.
- Consultas de ciudades y rutas.
- Operaciones de buses.
- Operaciones de conductores.
- Operaciones de viajes, únicamente si están implementadas.
- Optimización de rutas.

No pruebes operaciones inexistentes como si fueran parte del contrato.

### 2. Pruebas de autenticación y permisos

Comprueba:

- Peticiones públicas.
- Peticiones sin token.
- Token inválido.
- Usuario autenticado.
- Rol ADMIN.
- Rol USER.
- Operaciones restringidas.

Verifica que la autorización sea aplicada por el backend.

### 3. Pruebas de errores

Provoca errores controlados de:

- Validación.
- Autenticación.
- Autorización.
- Servicio gRPC no disponible.
- Timeout.
- Servicio MCP no disponible.
- Error interno.

Comprueba que se conviertan en respuestas GraphQL uniformes y que los mensajes destinados al usuario estén en español.

### 4. Pruebas de correlationId

Implementa pruebas que comprueben:

1. Una petición sin `x-correlation-id` recibe un identificador generado.
2. Una petición con identificador válido conserva ese identificador.
3. El identificador se propaga a los servicios externos cuando corresponda.
4. Los logs contienen el identificador.
5. Las respuestas GraphQL de error contienen el identificador.
6. El mismo identificador se conserva durante toda la operación.

### 5. Pruebas frontend

Comprueba:

- Inicio de sesión.
- Recuperación de sesión.
- Logout.
- Navegación protegida.
- Manejo de errores GraphQL.
- Visualización de errores y estados de carga.
- Funcionamiento de Apollo Client.
- Modo mock.
- Modo real.

### 6. Prueba de integración completa

Ejecuta un flujo desde el frontend hacia el BFF y sus dependencias disponibles.

Verifica que las respuestas recibidas coincidan con el contrato GraphQL.

### 7. Informe

Entrega:

- Pruebas agregadas.
- Archivos modificados.
- Comandos ejecutados.
- Resultados.
- Dependencias necesarias.
- Pruebas bloqueadas.
- Problemas pendientes.

No inventes resultados. Si una prueba depende de Kafka, gRPC o MCP y no están disponibles, márcala como bloqueada.

No modifiques funcionalidades de negocio durante esta etapa salvo que sea necesario para corregir un defecto demostrado por una prueba.