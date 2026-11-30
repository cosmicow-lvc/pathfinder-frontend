import { ApolloLink, from } from '@apollo/client';
import { CombinedGraphQLErrors } from '@apollo/client';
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
  if (CombinedGraphQLErrors.is(error)) return;
  const message = error instanceof Error ? error.message : 'No fue posible contactar al BFF.';
  window.dispatchEvent(new CustomEvent('pathfinder-notification', {
    detail: { type: 'error', title: 'Servicio no disponible', message },
  }));
});

const runtimeEnv = getRuntimeEnv();
const uri = runtimeEnv.graphqlUrl;
const httpLink = new HttpLink({ uri });
const useMocks = runtimeEnv.useMocks;

export const terminalLink: ApolloLink = useMocks ? mockLink : httpLink;
export const apolloLink = from([authLink, errorLink, terminalLink]);
