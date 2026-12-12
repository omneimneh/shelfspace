import { data, Link, redirect } from 'react-router';
import { explain } from '../features/account/account-form.ts';
import {
  AccountForm,
  AccountLinks,
  AccountPage,
} from '../features/account/account-page.tsx';
import { verifyEmail } from '../features/account/auth.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/verify-email';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Confirm your email',
    description: 'One last step before you can sign in.',
    path: paths.verifyEmail,
    isPrivate: true,
  });

export async function action({ request }: Route.ActionArgs) {
  const token = new URL(request.url).searchParams.get('token') ?? '';
  const { ok, code } = await verifyEmail(request, token);
  if (ok) return redirect(paths.signInAfter('email'));
  const problem =
    code === 'TOO_MANY_TRIES'
      ? explain(code)
      : 'This link no longer works. Sign in to get a new one.';
  return data({ problem }, { status: 400 });
}

/** A button, because mail scanners open links on their own. */
export default function VerifyEmail({ actionData }: Route.ComponentProps) {
  return (
    <AccountPage
      title="One last step"
      lead="Did you just join with this email address? If not, close this page, and nothing happens."
    >
      <AccountForm submit="Confirm my email" problem={actionData?.problem} />
      <AccountLinks>
        <Link to={paths.signIn()}>Back to sign in</Link>
      </AccountLinks>
    </AccountPage>
  );
}
