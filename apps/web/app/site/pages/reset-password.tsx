import { data, Link, redirect } from 'react-router';
import { NewPasswordField } from '../features/account/account-fields.tsx';
import { explain, readForm } from '../features/account/account-form.ts';
import {
  AccountForm,
  AccountLinks,
  AccountPage,
} from '../features/account/account-page.tsx';
import { postAuth } from '../features/account/auth.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/reset-password';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'New password',
    description: 'Choose a new password for your account.',
    path: paths.resetPassword,
    isPrivate: true,
  });

type Outcome = {
  problem?: string | undefined;
  fieldProblem?: string | undefined;
};

const fail = (outcome: Outcome) => data(outcome, { status: 400 });

export async function action({ request }: Route.ActionArgs) {
  const token = new URL(request.url).searchParams.get('token') ?? '';
  const { values, problems } = await readForm(request, ['newPassword']);
  if (problems) return fail({ fieldProblem: problems.newPassword });
  const body = { token, newPassword: values.newPassword };
  const { ok, code } = await postAuth(request, '/reset-password', body);
  if (!ok) return fail({ problem: explain(code) });
  return redirect(paths.signInAfter('password'));
}

export default function ResetPassword({ actionData }: Route.ComponentProps) {
  return (
    <AccountPage
      title="New password"
      lead="Choose a password you do not use anywhere else. This signs you out on every device."
    >
      <AccountForm submit="Save password" problem={actionData?.problem}>
        <NewPasswordField error={actionData?.fieldProblem} />
      </AccountForm>
      <AccountLinks>
        <Link to={paths.forgotPassword}>Ask for a new link</Link>
      </AccountLinks>
    </AccountPage>
  );
}
