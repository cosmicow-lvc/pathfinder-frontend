# FASE 1.5 — Conciliación técnica y preparación de implementación Pathfinder

La auditoría inicial está terminada. Antes de comenzar las modificaciones funcionales, necesito que revises sus conclusiones y prepares una implementación segura y coherente.

Trabaja sobre los repositorios existentes:

- pathfinder-frontend
- pathfinder-bff-gateway
- pathfinder-infra
- pathfinder-mcp-optimizer
- Microservicios relacionados.

## 1. Conciliar contratos GraphQL

Existen tres contratos:

1. `bbf-gateway/schema/schema.graphql`
2. `pathfinder-frontend/contracts/schema.graphql`
3. `pathfinder-infra/contracts/schema.graphql`

Utiliza el schema real generado por el BFF como fuente de verdad.

Identifica todas las diferencias entre los tres contratos.

Acciones:

- Determinar qué operaciones existen realmente.
- Identificar operaciones obsoletas.
- Eliminar divergencias injustificadas.
- No agregar `roles` ni `assignRole` al BFF si no forman parte de los requisitos reales.
- Preparar la sincronización de los contratos secundarios.

No modifiques todavía los resolvers para inventar operaciones.

## 2. Verificar las cuatro queries individuales

Inspecciona los resolvers y servicios correspondientes a:

- `city(id)`
- `ruta(id)`
- `bus(id)`
- `travel(id)`

Determina si:
- Están implementadas en el BFF.
- Funcionan en el microservicio correspondiente.
- Reciben correctamente el identificador.
- Devuelven la estructura esperada.
- Tienen problemas de validación o serialización.

Especial atención a `bus(id)`, cuyo comportamiento presentó anteriormente un error BAD_REQUEST.

No declares funcionalidad operativa únicamente porque aparezca en schema.graphql.

## 3. Configuración de red

Prepara una configuración coherente para tres escenarios:

### Desarrollo local
Frontend Vite → BFF publicado en el host.

### Docker Compose
Frontend en navegador → BFF publicado en el host, diferenciando esta URL de la comunicación entre contenedores.

### Kubernetes
Frontend → BFF mediante los servicios y mecanismos de exposición existentes.

Documenta las URLs y puertos correctos para cada escenario.

No utilices localhost dentro de contenedores cuando deban comunicarse con otros servicios.

## 4. Seguridad de secretos

Se detectaron posibles credenciales reales en:

- `pathfinder-infra/.env`
- `pathfinder-infra/k8s/02-secrets.yaml`

Inspecciona cómo se consumen estos secretos.

No imprimas sus valores.

Determina:
- Cuáles son secretos reales.
- Cuáles son valores de ejemplo.
- Qué servicios los necesitan.
- Cómo se inyectan en Docker Compose.
- Cómo se inyectan en Kubernetes.
- Si existe alguna duplicación o inconsistencia.

Prepara una propuesta de corrección que preserve la configuración funcional.

No rotes ni reemplaces secretos todavía.

## 5. Configuración MOCK

Conserva el sistema de mocks.

Asegura que existan configuraciones explícitas para:

- Desarrollo con mocks.
- Desarrollo conectado al BFF.
- Docker Compose.
- Producción.

La aplicación no debe conectarse accidentalmente a mocks cuando se espera una integración real.

## 6. Entregable

Genera un informe de conciliación con:

1. Diferencias entre contratos GraphQL.
2. Estado real de las cuatro queries individuales.
3. Problemas confirmados en resolvers y microservicios.
4. Matriz de URLs y puertos por entorno.
5. Diagnóstico de secretos sin exponer valores.
6. Configuración recomendada para MOCK.
7. Archivos que deben modificarse.
8. Orden definitivo de implementación.

No realices cambios funcionales todavía.

Al finalizar, espera la autorización para comenzar la implementación.