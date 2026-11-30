import { gql } from '@apollo/client';

export const OPTIMIZE_MUTATION = gql`
  query OptimizeRoute($input: OptimizeRouteInput!) {
    optimizeRoute(input: $input) {
      recommended {
        id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt
        ruta { id inicio { id nombre region pais } destino { id nombre region pais } }
        bus { id patente empresa estado driver { id nombre telefono rut activo } }
      }
      justificacion
      alternativas {
        id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt
        ruta { id inicio { id nombre region pais } destino { id nombre region pais } }
        bus { id patente empresa estado driver { id nombre telefono rut activo } }
      }
    }
  }
`;
