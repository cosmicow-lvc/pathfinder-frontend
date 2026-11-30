declare global {
  interface Window {
    __ENV__?: {
      VITE_GRAPHQL_URL?: string;
      VITE_USE_MOCKS?: string;
    };
  }
}

export interface RuntimeEnv {
  graphqlUrl: string;
  useMocks: boolean;
}

export function getRuntimeEnv(): RuntimeEnv {
  const runtime = window.__ENV__;
  const graphqlUrl =
    runtime?.VITE_GRAPHQL_URL
    ?? import.meta.env.VITE_GRAPHQL_URL
    ?? 'http://localhost:3000/graphql';
  const useMocksValue =
    runtime?.VITE_USE_MOCKS
    ?? import.meta.env.VITE_USE_MOCKS
    ?? 'false';

  return {
    graphqlUrl: graphqlUrl.trim(),
    useMocks: useMocksValue.trim().toLowerCase() === 'true',
  };
}
