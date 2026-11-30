import { gql } from '@apollo/client';

export const CITIES_QUERY = gql`
  query Cities($pais: String) { cities(pais: $pais) { id nombre pais region } }
`;
export const CREATE_CITY_MUTATION = gql`
  mutation CreateCity($input: CityInput!) { createCity(input: $input) { id nombre pais region } }
`;
export const UPDATE_CITY_MUTATION = gql`
  mutation UpdateCity($id: ID!, $input: CityInput!) { updateCity(id: $id, input: $input) { id nombre pais region } }
`;
export const DELETE_CITY_MUTATION = gql`
  mutation DeleteCity($id: ID!) { deleteCity(id: $id) }
`;
export const RUTAS_QUERY = gql`
  query Rutas($inicioId: ID, $destinoId: ID) {
    rutas(inicioId: $inicioId, destinoId: $destinoId) {
      id inicio { id nombre pais region } destino { id nombre pais region }
    }
  }
`;
export const CITY_QUERY = gql`
  query City($id: ID!) { city(id: $id) { id nombre pais region } }
`;
export const RUTA_QUERY = gql`
  query Ruta($id: ID!) {
    ruta(id: $id) { id inicio { id nombre pais region } destino { id nombre pais region } }
  }
`;
export const CREATE_RUTA_MUTATION = gql`
  mutation CreateRuta($input: RutaInput!) { createRuta(input: $input) { id inicio { id nombre pais region } destino { id nombre pais region } } }
`;
export const DELETE_RUTA_MUTATION = gql`
  mutation DeleteRuta($id: ID!) { deleteRuta(id: $id) }
`;
