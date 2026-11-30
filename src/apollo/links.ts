import { ApolloLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { HttpLink } from '@apollo/client';
import { mockLink } from '../mocks/mockLink';
import { generateUuidV4 } from '../utils/formatters';
import { getRuntimeEnv } from '../config/env';

const authLink = setContext((_, previousContext) => {
  const accessToken = localStorage.getItem('accessToken');
  return {
    ...previousContext,
    headers: {
      ...previousContext.headers,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      'x-correlation-id': generateUuidV4(),
    },
  };
});

export const errorLink = onError(({ error }) => {
  if (!('errors' in error) || !Array.isArray(error.errors) || !error.errors.length) return;
  const first = error.errors[0] as { message: string; extensions?: { code?: string; correlationId?: string } };
  const extensions = first.extensions as { code?: string; correlationId?: string } | undefined;
  const code = extensions?.code ?? 'INTERNAL_SERVER_ERROR';
  const labels: Record<string, string> = {
    BAD_REQUEST: 'Solicitud inválida',
    UNAUTHENTICATED: 'Sesión no válida',
    FORBIDDEN: 'Acceso denegado',
    NOT_FOUND: 'Recurso no encontrado',
    SERVICE_UNAVAILABLE: 'Servicio no disponible',
    TIMEOUT: 'Tiempo de espera agotado',
    INTERNAL_SERVER_ERROR: 'Error interno',
  };
  window.dispatchEvent(new CustomEvent('pathfinder-notification', {
    detail: { type: 'error', title: labels[code] ?? 'Error', message: first.message, correlationId: extensions?.correlationId },
  }));
});

const runtimeEnv = getRuntimeEnv();
const uri = runtimeEnv.graphqlUrl;
const httpLink = new HttpLink({ uri });
const useMocks = runtimeEnv.useMocks;

export const terminalLink: ApolloLink = useMocks ? mockLink : httpLink;
export const apolloLink = from([authLink, errorLink, terminalLink]);
