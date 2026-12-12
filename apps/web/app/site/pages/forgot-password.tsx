import { data, Link } from 'react-router';
import { EmailField } from '../features/account/account-fields.tsx';
import {
  explain,
  type Problems,
  readForm,
} from '../features/account/account-form.ts';
import {
  AccountForm,
  AccountLinks,
  AccountPage,
} from '../features/account/account-page.tsx';
import { NoEmail } from '../features/account/no-email.tsx';
import { postAuth } from '../features/account/auth.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/forgot-password';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Forgot your password?',
    description: 'Get a link to choose a new password.',
    path: paths.forgotPassword,
    isPrivate: true,
  });

type Outcome = {
  email: string;
  problem?: string;
  problems?: Problems;
  isSent?: boolean;
};

const answer = (outcome: Outcome) =>
  data(outcome, { status: outcome.isSent ? 200 : 400 });

export async function action({ request }: Route.ActionArgs) {
  const { values, problems } = await readForm(request, ['email']);
  const { email } = values;
  if (problems) return answer({ email, problems });
  const path = '/request-password-reset';
  const { ok, code } = await postAuth(request, path, { email });
  if (!ok) return answer({ email, problem: explain(code) });
  return answer({ email, isSent: true });
}

export default function ForgotPassword({ actionData }: Route.ComponentProps) {
  return (
    <AccountPage
      title={actionData?.isSent ? 'Check your email' : 'New password'}
      lead={
        actionData?.isSent
          ? `If ${actionData.email} has an account, look for our link there. It works for one hour.`
          : 'Enter your email, and we will send you a link.'
      }
    >
      {actionData?.isSent ? (
        <NoEmail />
      ) : (
        <AccountForm submit="Send the link" problem={actionData?.problem}>
          <EmailField
            value={actionData?.email}
            error={actionData?.problems?.email}
          />
        </AccountForm>
      )}
      <AccountLinks>
        <Link to={paths.signIn()}>Back to sign in</Link>
      </AccountLinks>
    </AccountPage>
  );
}
