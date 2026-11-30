### PROMPT 1 — Auditoría de incompatibilidades y plan de corrección

Actúa como un arquitecto de software senior especializado en NestJS, GraphQL, React, TypeScript y Apollo Client.
Implementa las instrucciones de `task/allprompts.md`
Tengo dos proyectos que deben integrarse:

- `pathfinder-bff-gateway`: backend BFF desarrollado con NestJS y GraphQL.
- `pathfinder-frontend`: frontend desarrollado con React, TypeScript y Apollo Client.

Necesito que analices ambos repositorios para detectar y resolver las incompatibilidades que impiden su integración.

**En esta primera etapa NO modifiques código.**

Revisa especialmente:

1. `contracts/schema.graphql` del BFF.
2. Todos los resolvers y módulos GraphQL del BFF.
3. Los archivos `src/graphql/*.ts` del frontend.
4. `src/types/` del frontend.
5. `src/context/AuthContext.tsx`.
6. `src/apollo/` y `src/mocks/`.
7. Las páginas `LoginPage`, `OptimizePage`, `TravelsPage`, `RutasCiudadesPage` y `BusesConductoresPage`.
8. La configuración de Docker, CORS y variables de entorno de ambos proyectos.

Genera una tabla con estas columnas:

- Dominio.
- Operación que espera el frontend.
- Operación que realmente ofrece el BFF.
- Diferencia encontrada.
- Proyecto que debería modificarse.
- Solución propuesta.

Analiza específicamente:

- Autenticación: `login`, `register`, `refreshToken`, `logout` y `me`.
- Ciudades y rutas.
- Buses y conductores.
- Viajes (`travels`).
- Optimización de rutas.
- Roles y permisos.
- Manejo de errores GraphQL.
- Identificadores de correlación.
- Configuración de conexión entre frontend y BFF.

**Restricciones:**

- No inventes queries, mutations, campos ni tipos.
- No asumas que una operación existe porque el frontend la utiliza.
- No elimines funcionalidades sin explicar qué se perdería.
- No cambies todavía el contrato GraphQL.
- Distingue entre una incompatibilidad real y una funcionalidad que simplemente falta implementar.

Al finalizar, entrega un plan de corrección ordenado por prioridad y espera mi aprobación antes de modificar archivos.