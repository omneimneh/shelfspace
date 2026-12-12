import { FixableError } from '@shelfspace/api-client/request.server';

/** What happened. A problem needs a change before it can be saved. */
export type Outcome = { note?: string; problem?: string };

/** Turns a refusal that the visitor can fix into a message for the form. */
export async function explainProblems(
  run: () => Promise<Response | Outcome>,
): Promise<Response | Outcome> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof FixableError) return { problem: error.message };
    throw error;
  }
}
