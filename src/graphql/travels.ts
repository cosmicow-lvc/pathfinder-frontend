import { gql } from '@apollo/client';

export const TRAVELS_QUERY = gql`
  query Travels($filter: TravelFilter) {
    travels(filter: $filter) { id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt ruta { id inicio { id nombre } destino { id nombre } } bus { id patente empresa estado } }
  }
`;
