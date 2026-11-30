import { gql } from '@apollo/client';

export const TRAVELS_QUERY = gql`
  query Travels($filter: TravelFilter) {
    travels(filter: $filter) { id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt ruta { id inicio { id nombre } destino { id nombre } } bus { id patente empresa estado } }
  }
`;
export const TRAVEL_QUERY = gql`
  query Travel($id: ID!) {
    travel(id: $id) { id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt ruta { id inicio { id nombre } destino { id nombre } } bus { id patente empresa estado } }
  }
`;
export const CREATE_TRAVEL_MUTATION = gql`
  mutation CreateTravel($input: CreateTravelInput!) {
    createTravel(input: $input) { id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt ruta { id inicio { id nombre } destino { id nombre } } bus { id patente empresa estado } }
  }
`;
export const UPDATE_TRAVEL_MUTATION = gql`
  mutation UpdateTravel($id: ID!, $input: UpdateTravelInput!) {
    updateTravel(id: $id, input: $input) { id costo divisa duracionMinutos horaSalida diasOperacion activo createdAt updatedAt ruta { id inicio { id nombre } destino { id nombre } } bus { id patente empresa estado } }
  }
`;
