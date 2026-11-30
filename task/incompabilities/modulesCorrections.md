### PROMPT 3 — Unificar gestión de ciudades, rutas, buses y conductores

Actúa como un desarrollador senior especializado en NestJS, GraphQL y React.
Implementa las instrucciones de `task/allprompts.md`
Necesito que revises y corrijas las operaciones de gestión de ciudades, rutas, buses y conductores entre el BFF y el frontend de MS Pathfinder.

### Backend

Inspecciona:

- `contracts/schema.graphql`.
- Los módulos y resolvers de rutas.
- Los módulos y resolvers de buses.
- Los servicios y clientes que utilizan Kafka.
- Los tipos GraphQL y DTO existentes.

### Frontend

Inspecciona:

- `src/graphql/rutas.ts`.
- `src/graphql/buses.ts`.
- `src/pages/RutasCiudadesPage.tsx`.
- `src/pages/BusesConductoresPage.tsx`.
- `src/types/`.
- `src/mocks/mockLink.ts`.

### Objetivo

Conseguir que todas las operaciones que utiliza el frontend coincidan exactamente con las que ofrece el BFF.

### Ciudades y rutas

Comprueba qué operaciones existen realmente para:

- Consultar ciudades.
- Crear ciudades.
- Actualizar ciudades.
- Eliminar ciudades.
- Consultar rutas.
- Crear rutas.
- Actualizar rutas.
- Eliminar rutas.

Si una operación no existe en el BFF, no la simules como si estuviera disponible en producción.

Determina si puede implementarse utilizando los servicios existentes. Si requiere una funcionalidad nueva en otro microservicio, documenta esa dependencia y no inventes una implementación local que no persista los datos reales.

### Buses

Respeta las operaciones que realmente existan en el contrato.

Comprueba especialmente:

- `buses(estado)`.
- `createBus(input)`.
- `changeBusStatus(id, estado)`.

No agregues una eliminación física si el contrato no la contempla.

Si el frontend muestra una acción que el backend no soporta, adapta la interfaz para que no ofrezca esa acción.

### Conductores

Comprueba:

- `drivers`.
- `createDriver(input)`.

No agregues edición o eliminación si no están implementadas en el backend.

### Permisos

Respeta los permisos `[ADMIN]` del BFF.

- ADMIN puede realizar las operaciones administrativas disponibles.
- USER debe tener únicamente las capacidades permitidas por el backend.
- El frontend puede ocultar botones administrativos, pero nunca debe reemplazar la autorización del BFF.

### Modo mock

Actualiza `mockLink.ts` para que las operaciones simuladas tengan exactamente los mismos nombres, argumentos, tipos y restricciones que el contrato real.

No mantengas operaciones ficticias que funcionen en modo mock pero fallen al conectarse al BFF.

### Validaciones

Comprueba:

- Consultas de ciudades y rutas.
- Creación y actualización, solo cuando estén soportadas.
- Eliminación, solo cuando esté soportada.
- Consulta de buses por estado.
- Creación de buses.
- Cambio de estado de buses.
- Consulta y creación de conductores.
- Permisos de ADMIN y USER.

Ejecuta build, lint y pruebas disponibles.

Al finalizar, entrega una tabla con las operaciones soportadas, las operaciones adaptadas y las funcionalidades que siguen dependiendo de otros servicios.