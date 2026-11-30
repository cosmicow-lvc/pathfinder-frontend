import { gql } from '@apollo/client';

export const CITIES_QUERY = gql`query Cities { cities { id nombre region activo } }`;
export const RUTAS_QUERY = gql`query Rutas { rutas { id inicio { id nombre } destino { id nombre } distanciaKm duracionEstimadaMinutos activa } }`;
