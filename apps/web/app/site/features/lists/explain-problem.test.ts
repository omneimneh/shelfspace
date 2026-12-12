import { FixableError } from '@shelfspace/api-client/request.server';
import { data } from 'react-router';
import { expect, test } from 'vitest';
import { explainProblem } from './explain-problem.ts';

test('explains wrong input and an API that is down', () => {
  expect(explainProblem(new FixableError('Enter a name.'))).toBe(
    'Enter a name.',
  );
  expect(explainProblem(data(null, { status: 503 }))).toMatch(/try again/);
});

test('passes on redirects and refusals', () => {
  for (const thrown of [data(null, { status: 403 }), new Response()])
    expect(() => explainProblem(thrown)).toThrow();
});
