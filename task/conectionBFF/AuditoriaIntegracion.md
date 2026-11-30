# FASE 1 — Auditoría de integración Pathfinder

Actúa como un ingeniero de software senior especializado en arquitecturas de microservicios, GraphQL, Apollo Client, React, TypeScript, Docker y Kubernetes.

Necesito que audites los siguientes proyectos:

- `pathfinder-frontend`
- `bbf-gateway` (BFF GraphQL)
- `pathfinder-infra`
- Microservicios relacionados con rutas, buses, conductores y viajes.
- `mcp-optimizer`

## Objetivo

Preparar una integración funcional de extremo a extremo entre el frontend y el BFF real, eliminando dependencias de mocks para el funcionamiento normal del sistema.

## Instrucciones

1. Inspecciona la estructura real de los tres repositorios.
2. Identifica cómo se comunican actualmente los microservicios con el BFF.
3. Inspecciona obligatoriamente:
   - `bbf-gateway/schema/schema.graphql`
   - `pathfinder-frontend/src/graphql/`
   - `pathfinder-frontend/src/apollo/`
   - `pathfinder-frontend/src/config/env.ts`
   - `pathfinder-frontend/src/mocks/mockLink.ts`
   - `pathfinder-infra/docker-compose.yml`
   - Configuraciones `.env`, Kubernetes y Secrets.
4. Compara las operaciones GraphQL disponibles con las implementadas en el frontend.
5. Identifica errores funcionales, inconsistencias de configuración y problemas de comunicación.
6. Comprueba si existen configuraciones duplicadas o contradictorias entre Docker Compose, Kubernetes y los archivos de entorno.

## Restricciones importantes

- No inventes operaciones GraphQL.
- No agregues mutaciones que no existan en el contrato real del BFF.
- No reemplaces implementaciones funcionales por mocks.
- No sobrescribas configuraciones de infraestructura sin comprender su propósito.
- No expongas secretos ni valores sensibles en los informes.
- No modifiques archivos todavía.

## Entregable

Genera un informe con:

1. Estado actual de cada repositorio.
2. Operaciones GraphQL disponibles y su correspondencia con el frontend.
3. Problemas encontrados y sus ubicaciones exactas.
4. Dependencias entre los cambios necesarios.
5. Archivos que deberán modificarse.
6. Riesgos de compatibilidad.
7. Plan de implementación ordenado por prioridad.

Distingue claramente entre:
- Problemas confirmados.
- Problemas potenciales.
- Problemas que requieren pruebas adicionales.

No declares una funcionalidad como implementada únicamente porque exista su código. Debes identificar si realmente funciona contra el servicio correspondiente.