### PROMPT 4 — Alinear completamente el frontend con el contrato GraphQL real

Actúa como un desarrollador senior especializado en React, TypeScript, GraphQL y Apollo Client.
Antes de continuar, implementa las instrucciones de `taks/allprompts.md`

Necesito alinear `pathfinder-frontend` con el contrato GraphQL definitivo de `pathfinder-bff-gateway`. Los contratos de la aplicacion y su infraestructura los debes revisar en el directorio `pathfinder-infra` 

Utiliza el SDL generado y validado en el backend como fuente de verdad.

### Paso 1: auditoría frontend

Inspecciona:

- Documentos GraphQL.
- Tipos TypeScript.
- Hooks personalizados.
- Componentes y páginas.
- AuthContext.
- Apollo Client.
- MockLink.
- Tipos de respuestas y errores.

Identifica todas las diferencias entre el frontend y el SDL.

### Paso 2: corregir tipos

- Elimina campos que el BFF no entrega.
- Añade campos que pertenezcan realmente al contrato.
- Corrige nombres de operaciones.
- Corrige argumentos.
- Corrige tipos escalares.
- Corrige enums.
- Corrige nulabilidad.
- Corrige listas y objetos anidados.

No agregues propiedades por conveniencia visual si el backend no las ofrece.

### Paso 3: operaciones

Alinea las operaciones de:

- Autenticación.
- Ciudades.
- Rutas.
- Buses.
- Conductores.
- Viajes.
- Optimización.

Implementa en el frontend únicamente las operaciones disponibles en el SDL y respaldadas por el backend.

En particular:

- `me` y `logout` deben utilizar las operaciones corregidas en el BFF.
- No implementes `updateRuta` si no existe en el contrato.
- No implementes `deleteBus` si no existe en el contrato.
- No inventes asignación de roles ni listados de roles.
- No presentes funcionalidades mock como funcionalidades reales.

### Paso 4: mocks

Actualiza `mockLink.ts`.

El modo mock debe respetar:

- Nombres de operaciones.
- Argumentos.
- Tipos de respuesta.
- Enums.
- Errores.
- Permisos.
- Restricciones del contrato real.

Elimina o adapta las operaciones ficticias que actualmente ocultan incompatibilidades.

### Paso 5: generación de tipos

Si el proyecto ya utiliza generación de tipos GraphQL, corrige su configuración.

Si no existe, evalúa incorporar GraphQL Code Generator de forma compatible con la estructura actual.

No mantengas manualmente tipos duplicados si pueden generarse de forma segura desde el SDL.

### Paso 6: validación

Comprueba que todas las operaciones del frontend validen contra el SDL.

Ejecuta:

- TypeScript.
- Build.
- Lint.
- Pruebas de componentes.
- Pruebas de Apollo.
- Pruebas de mocks.

### Restricciones

- No cambies el diseño visual sin necesidad.
- No elimines páginas completas para ocultar incompatibilidades.
- No inventes operaciones backend.
- Conserva `VITE_USE_MOCKS` para desarrollo.

### Entregables

Entrega una tabla con cada operación y su estado de compatibilidad, los tipos corregidos, los mocks modificados y los resultados de las pruebas.