import { GraphQLError } from 'graphql';

/** An error that the caller can fix, so its message may leave the server. */
export function badInput(message: string) {
  return new GraphQLError(message, { extensions: { code: 'BAD_USER_INPUT' } });
}
