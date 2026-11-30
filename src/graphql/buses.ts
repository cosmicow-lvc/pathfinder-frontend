import { gql } from '@apollo/client';

export const BUSES_QUERY = gql`query Buses { buses { id patente empresa capacidad estado activo conductorId conductor { id nombre rut licencia activo } } }`;
export const DRIVERS_QUERY = gql`query Drivers { drivers { id nombre rut licencia activo } }`;
