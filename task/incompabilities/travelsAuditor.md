### PROMPT 4 — Analizar e integrar el dominio de viajes

Actúa como un arquitecto de software senior especializado en NestJS, GraphQL y sistemas distribuidos.
Implementa las instrucciones de `task/allprompts.md`
Necesito resolver la integración de la página `TravelsPage.tsx` del frontend con `pathfinder-bff-gateway`.

### Problema

El frontend posee una funcionalidad de gestión y consulta de viajes (`travels`), pero necesito comprobar si el BFF realmente ofrece las operaciones necesarias.

### Primera tarea: auditoría

Inspecciona:

- `contracts/schema.graphql`.
- Todos los módulos GraphQL del BFF.
- Los resolvers y servicios existentes.
- Los contratos `.proto`.
- Los productores y consumidores Kafka.
- `src/graphql/travels.ts` del frontend.
- `src/pages/TravelsPage.tsx`.
- Los tipos `Travel` y sus inputs.
- Los mocks relacionados con viajes.

Identifica exactamente qué operaciones existen y cuáles faltan.

### Segunda tarea: propuesta

Determina si el dominio de viajes:

1. Ya está implementado en algún servicio y solo falta exponerlo en el BFF.
2. Existe parcialmente y requiere completar operaciones.
3. No está implementado y depende de desarrollar otro microservicio.

No inventes datos, persistencia, eventos Kafka ni operaciones GraphQL.

Si existe un servicio que administra viajes, utiliza sus contratos y mecanismos actuales.

Si no existe, no simules que el BFF puede crear, actualizar o eliminar viajes reales. Entrega una propuesta técnica con las dependencias necesarias.

### Tercera tarea: implementación

Si la infraestructura existente permite implementarlo:

- Expón las operaciones necesarias mediante GraphQL.
- Mantén la arquitectura BFF.
- Reutiliza los servicios y contratos existentes.
- Implementa validaciones y permisos.
- Actualiza los documentos GraphQL y tipos del frontend.
- Adapta `TravelsPage.tsx` al contrato definitivo.
- Actualiza los mocks para reflejar el mismo comportamiento.

Si no es posible implementarlo sin desarrollar otro servicio, deja la página preparada para mostrar un estado claro de funcionalidad no disponible y documenta qué falta.

### Restricciones

- No inventes operaciones.
- No agregues almacenamiento local como sustituto de la persistencia del backend.
- No alteres la información de viajes para que coincida artificialmente con los mocks.
- No rompas las funcionalidades existentes.

Al finalizar, informa qué se pudo implementar, qué quedó pendiente y qué servicio o contrato se necesita para completar el dominio.