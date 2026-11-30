import { ApolloClient, InMemoryCache } from '@apollo/client';
import { apolloLink } from './links';
import { getRuntimeEnv } from '../config/env';

getRuntimeEnv();

export const apolloClient = new ApolloClient({
  link: apolloLink,
  cache: new InMemoryCache(),
  defaultOptions: { watchQuery: { fetchPolicy: 'cache-and-network' } },
});
