import { gql } from '@apollo/client';

export const BUSES_QUERY = gql`
  query Buses($estado: BusStatus) {
    buses(estado: $estado) {
      id patente empresa estado updatedAt
      driver { id nombre telefono rut activo }
    }
  }
`;
export const BUS_QUERY = gql`
  query Bus($id: ID!) {
    bus(id: $id) {
      id patente empresa estado updatedAt
      driver { id nombre telefono rut activo }
    }
  }
`;
export const DRIVERS_QUERY = gql`
  query Drivers {
    drivers { id nombre telefono rut activo }
  }
`;
export const CREATE_DRIVER_MUTATION = gql`
  mutation CreateDriver($input: DriverInput!) {
    createDriver(input: $input) { id nombre telefono rut activo }
  }
`;
export const CREATE_BUS_MUTATION = gql`
  mutation CreateBus($input: BusInput!) {
    createBus(input: $input) {
      id patente empresa estado updatedAt
      driver { id nombre telefono rut activo }
    }
  }
`;
export const CHANGE_BUS_STATUS_MUTATION = gql`
  mutation ChangeBusStatus($id: ID!, $estado: BusStatus!) {
    changeBusStatus(id: $id, estado: $estado) {
      id patente empresa estado updatedAt
      driver { id nombre telefono rut activo }
    }
  }
`;
