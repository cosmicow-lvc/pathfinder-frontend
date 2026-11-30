// @vitest-environment jsdom
import { ApolloClient, InMemoryCache, execute } from '@apollo/client';
import { gql } from '@apollo/client';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockLink } from './mockLink';
import { resetMockDb } from './seedData';

function request(query: ReturnType<typeof gql>, variables: Record<string, unknown>, authorization?: string) {
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const client = new ApolloClient({ cache: new InMemoryCache(), link: mockLink });
    execute(mockLink, {
      query,
      variables,
      context: {
        headers: {
          Authorization: authorization,
          'x-correlation-id': 'prueba-123',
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
});
