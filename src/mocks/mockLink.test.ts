// @vitest-environment jsdom
import { ApolloClient, InMemoryCache, execute } from '@apollo/client';
import { gql } from '@apollo/client';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockLink } from './mockLink';
import { resetMockDb } from './seedData';

function request(
  query: ReturnType<typeof gql>,
  variables: Record<string, unknown>,
  authorization?: string,
  correlationId = 'prueba-123',
) {
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const client = new ApolloClient({ cache: new InMemoryCache(), link: mockLink });
    execute(mockLink, {
      query,
      variables,
      context: {
        headers: {
          Authorization: authorization,
          ...(correlationId ? { 'x-correlation-id': correlationId } : {}),
        },
      },
    }, { client }).subscribe({
      next: (value) => resolve(value as Record<string, unknown>),
      error: reject,
    });
  });
}

describe('mockLink contract behavior', () => {
  beforeEach(() => {
    localStorage.clear();
    resetMockDb();
  });

  it('allows an admin mutation for a mock admin session', async () => {
    const result = await request(gql`
      mutation CreateCity($input: CityInput!) {
        createCity(input: $input) { id nombre pais region }
      }
    `, { input: { nombre: 'Arica', pais: 'Chile', region: 'Arica y Parinacota' } }, 'Bearer mock-admin-user-admin');

    expect(result.data).toEqual({
      createCity: expect.objectContaining({
        nombre: 'Arica',
        pais: 'Chile',
        region: 'Arica y Parinacota',
      }),
    });
  });

  it('returns a GraphQL UNAUTHENTICATED error for invalid login', async () => {
    const result = await request(gql`
      mutation Login($input: LoginInput!) {
        login(input: $input) { accessToken refreshToken expiresAt user { id } }
      }
    `, { input: { email: 'nadie@pathfinder.cl', password: 'incorrecta' } });

    expect(result.errors).toEqual([
      expect.objectContaining({
        message: 'Credenciales inválidas',
        extensions: expect.objectContaining({
          code: 'UNAUTHENTICATED',
          correlationId: 'prueba-123',
        }),
      }),
    ]);
  });

  it('generates a correlation id when the request has no header', async () => {
    const result = await request(gql`
      mutation Login($input: LoginInput!) {
        login(input: $input) { accessToken }
      }
    `, { input: { email: 'nadie@pathfinder.cl', password: 'incorrecta' } }, undefined, '');

    const error = (result.errors as Array<{ extensions?: { correlationId?: string } }>)[0];
    expect(error.extensions?.correlationId).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('returns an individual city using an integer ID', async () => {
    const result = await request(gql`query City($id: ID!) { city(id: $id) { id nombre } }`, { id: '1' });
    expect(result.data).toEqual({ city: expect.objectContaining({ id: '1', nombre: 'Coquimbo' }) });
  });

  it('returns an individual route using a UUID', async () => {
    const id = '10000000-0000-4000-8000-000000000001';
    const result = await request(gql`query Ruta($id: ID!) { ruta(id: $id) { id inicio { id nombre } destino { id nombre } } }`, { id });
    expect(result.data).toEqual({ ruta: expect.objectContaining({ id }) });
  });

  it('returns an individual bus using a UUID', async () => {
    const id = '20000000-0000-4000-8000-000000000001';
    const result = await request(gql`query Bus($id: ID!) { bus(id: $id) { id patente estado } }`, { id });
    expect(result.data).toEqual({ bus: expect.objectContaining({ id, patente: 'ABCD-12' }) });
  });

  it('returns an individual travel using a UUID', async () => {
    const id = '30000000-0000-4000-8000-000000000001';
    const result = await request(gql`query Travel($id: ID!) { travel(id: $id) { id costo activo } }`, { id });
    expect(result.data).toEqual({ travel: expect.objectContaining({ id, activo: true }) });
  });
});
