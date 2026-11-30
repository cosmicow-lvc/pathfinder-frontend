# FASE 2 — Implementación controlada de integración Frontend + BFF

La auditoría y conciliación técnica están terminadas y autorizadas para comenzar la implementación.

Trabaja directamente sobre los repositorios existentes:

- pathfinder-frontend
- pathfinder-bff-gateway
- pathfinder-infra

Utiliza los informes de auditoría y conciliación como referencia, pero vuelve a inspeccionar los archivos antes de modificarlos.

## OBJETIVO

Conseguir que Pathfinder Frontend pueda trabajar contra el BFF GraphQL real, con contratos sincronizados, configuración de red coherente y sin activar mocks accidentalmente.

## 1. Sincronización de contratos GraphQL

Fuente de verdad:

`pathfinder-bff-gateway/bbf-gateway/schema/schema.graphql`

Sincroniza:

- `pathfinder-frontend/contracts/schema.graphql`
- `pathfinder-infra/contracts/schema.graphql`

Elimina las operaciones obsoletas `roles` y `assignRole` de los contratos secundarios, siempre que la comparación actual confirme que no existen en el BFF.

Conserva los tipos y campos que sí existen.

No modifiques el schema real del BFF.

No inventes operaciones ni modifiques resolvers para compensar diferencias de los contratos secundarios.

Ejecuta los validadores GraphQL correspondientes en cada repositorio.

## 2. Queries individuales en frontend

Las siguientes operaciones ya existen en el BFF:

- `city(id)`
- `ruta(id)`
- `bus(id)`
- `travel(id)`

Implementa sus documentos GraphQL en:

- `src/graphql/rutas.ts`
- `src/graphql/buses.ts`
- `src/graphql/travels.ts`

Actualiza `src/mocks/mockLink.ts` para que sus handlers tengan paridad con las operaciones reales.

Respeta los tipos de identificadores:

- City: entero.
- Ruta: UUID.
- Bus: UUID.
- Travel: UUID.

No modifiques los resolvers del BFF si no existe un defecto demostrado.

## 3. Correcciones funcionales CRUD

Aplica las correcciones identificadas en la auditoría:

### RutasCiudadesPage.tsx

Refrescar `allCitiesResult` después de crear, editar o eliminar ciudades.

### BusesConductoresPage.tsx

Permitir asignar únicamente conductores activos durante la creación de buses.

### TravelsPage.tsx

Impedir seleccionar buses no activos al crear viajes.

Impedir reactivar un viaje cuando el bus asociado no está activo y mostrar un mensaje explicativo.

### OptimizePage.tsx

Filtrar los destinos disponibles según las rutas existentes desde la ciudad de origen seleccionada.

Mantener coherencia con el contrato real del BFF.

## 4. Configuración de red Docker Compose

La auditoría recomienda unificar el puerto público del BFF en 3000.

Antes de cambiarlo:

- Comprueba que el puerto 3000 esté libre.
- Inspecciona las publicaciones actuales.
- Identifica dependencias con scripts y documentación.
- Evita alterar puertos internos de los contenedores.

Si está disponible, utiliza:

`http://localhost:3000/graphql`

como URL accesible desde el navegador.

Si no está disponible, conserva el puerto 3100 y documenta una configuración coherente.

No fuerces un puerto que esté ocupado.

Diferencia correctamente:

- URL del navegador.
- Comunicación entre contenedores.
- Comunicación entre servicios Kubernetes.

## 5. Configuración MOCK

Conserva MockLink.

Establece configuraciones explícitas:

- Desarrollo con mocks.
- Desarrollo contra BFF.
- Docker Compose contra BFF.
- Kubernetes contra BFF.

Las imágenes destinadas a integración real y producción deben utilizar `VITE_USE_MOCKS=false`.

No elimines funcionalidades de desarrollo.

Evita que una variable ausente provoque silenciosamente que una instalación de integración utilice mocks.

## 6. Seguridad

No imprimas secretos.

No copies credenciales reales a archivos de documentación.

No rotes credenciales.

No reemplaces los Kubernetes Secrets existentes sin verificar primero sus consumidores.

Mantén `.env.example` con placeholders.

Si detectas secretos versionados, documenta el riesgo y prepara una solución compatible con el mecanismo actual de despliegue.

## 7. Manejo de errores Apollo

Revisa `src/apollo/links.ts`.

Elimina notificaciones duplicadas entre `errorLink` y los componentes.

Utiliza `CombinedGraphQLErrors.is(error)` de Apollo Client v4.

Centraliza errores GraphQL y permite que los componentes manejen los errores de red sin duplicar alertas.

## 8. Pruebas

Ejecuta:

- `npm run validate:graphql`
- `npm run build`
- `npm test -- --run`

En los repositorios correspondientes, ejecuta sus validaciones disponibles.

Agrega pruebas para las cuatro queries individuales utilizando IDs con formatos válidos.

No declares las consultas funcionales contra servicios reales si solo fueron probadas con mocks.

## 9. Restricciones

- No implementar mutaciones inexistentes.
- No modificar reglas de negocio.
- No desactivar validaciones.
- No sustituir servicios reales por mocks.
- No eliminar configuraciones Kubernetes existentes.
- No realizar refactorizaciones ajenas al objetivo.
- No sobrescribir cambios previos del usuario.

## 10. Informe final

Entrega:

1. Archivos modificados por repositorio.
2. Cambios realizados.
3. Contratos sincronizados.
4. Configuración de red resultante.
5. Configuración MOCK resultante.
6. Pruebas ejecutadas y resultados.
7. Problemas que requieren intervención en microservicios.
8. Riesgos pendientes.

Distingue entre pruebas unitarias, integración y E2E.

Al terminar, detente y espera autorización para la siguiente fase.