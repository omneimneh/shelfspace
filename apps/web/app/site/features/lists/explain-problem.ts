import { FixableError } from '@shelfspace/api-client/request.server';

/** Says what went wrong next to the button, so the page stays open. */
export function explainProblem(error: unknown) {
  if (error instanceof FixableError) return error.message;
  const { status } = (error as { init?: { status?: number } }).init ?? {};
  if (status === 503) return 'That did not work. Please try again in a moment.';
  throw error;
}
