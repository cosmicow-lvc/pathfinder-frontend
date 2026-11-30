import { gql } from '@apollo/client';

export const ME_QUERY = gql`
  query Me { me { id email nombre activo roles { id nombre descripcion } createdAt } }
`;
export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) { accessToken refreshToken expiresAt user { id email nombre activo roles { id nombre descripcion } createdAt } }
  }
`;
export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) { accessToken refreshToken expiresAt user { id email nombre activo roles { id nombre descripcion } createdAt } }
  }
`;
export const REFRESH_MUTATION = gql`
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(refreshToken: $refreshToken) { accessToken refreshToken expiresAt user { id email nombre activo roles { id nombre descripcion } createdAt } }
  }
`;
export const LOGOUT_MUTATION = gql`mutation Logout { logout }`;
