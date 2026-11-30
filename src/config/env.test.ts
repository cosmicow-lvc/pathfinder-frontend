// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { getRuntimeEnv } from './env';

describe('runtime environment', () => {
  afterEach(() => {
    delete window.__ENV__;
  });

  it('uses HttpLink settings with a configurable GraphQL URL', () => {
    window.__ENV__ = {
      VITE_GRAPHQL_URL: '  http://localhost:3000/graphql  ',
      VITE_USE_MOCKS: 'FALSE',
    };

    expect(getRuntimeEnv()).toEqual({
      graphqlUrl: 'http://localhost:3000/graphql',
      useMocks: false,
    });
  });

  it('uses mock mode case-insensitively', () => {
    window.__ENV__ = {
      VITE_GRAPHQL_URL: 'http://localhost:3000/graphql',
      VITE_USE_MOCKS: ' true ',
    };

    expect(getRuntimeEnv().useMocks).toBe(true);
  });

  it('defaults to real BFF integration when runtime variables are absent', () => {
    expect(getRuntimeEnv()).toEqual({
      graphqlUrl: 'http://localhost:3000/graphql',
      useMocks: false,
    });
  });
});
