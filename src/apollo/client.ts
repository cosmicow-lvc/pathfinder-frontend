import { ApolloClient, InMemoryCache } from '@apollo/client';
import { apolloLink } from './links';

export const apolloClient = new ApolloClient({
  link: apolloLink,
  cache: new InMemoryCache(),
  defaultOptions: { watchQuery: { fetchPolicy: 'cache-and-network' } },
});
