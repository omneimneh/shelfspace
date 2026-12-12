import { data, Link, redirect, useSearchParams } from 'react-router';
import {
  EmailField,
  PasswordField,
} from '../features/account/account-fields.tsx';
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
import { readNextPage } from '../features/account/next-page.ts';
import { getViewer } from '../features/account/viewer.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/sign-in';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Sign in',
    description:
      'Sign in to keep a watchlist, and to see what you have watched.',
    path: paths.signIn(),
    isPrivate: true,
  });

const nextPage = (request: Request) =>
  readNextPage(new URL(request.url).searchParams.get('next'));

export async function loader({ request }: Route.LoaderArgs) {
  if (await getViewer(request)) throw redirect(nextPage(request));
  return null;
}

type Outcome = {
  email: string;
  problem?: string;
  problems?: Problems;
  isUnconfirmed?: boolean;
};

const fail = (outcome: Outcome) => data(outcome, { status: 400 });

export async function action({ request }: Route.ActionArgs) {
  const { values, problems } = await readForm(request, ['email', 'password']);
  const { email } = values;
  if (problems) return fail({ email, problems });
  const { ok, code, headers } = await postAuth(
    request,
    '/sign-in/email',
    values,
  );
  if (ok) return redirect(nextPage(request), { headers });
  if (code === 'EMAIL_NOT_VERIFIED')
    return fail({ email, isUnconfirmed: true });
  return fail({ email, problem: explain(code) });
}

function describeVisit(query: URLSearchParams) {
  const next = query.get('next');
  if (query.get('done') === 'email')
    return 'Your email is confirmed. Sign in to start your lists.';
  if (query.get('done') === 'password')
    return 'Your new password is saved. Sign in with it.';
  if (next === paths.lists)
    return 'Your lists are private, so you need to sign in first.';
  if (next?.startsWith(`${paths.movies}/`))
    return 'You need an account to keep movies on a list.';
  return 'Pick up your lists where you left them.';
}

export default function SignIn({ actionData }: Route.ComponentProps) {
  const [query] = useSearchParams();
  if (actionData?.isUnconfirmed)
    return (
      <AccountPage
        title="Check your email"
        lead={`Confirm your email first. Look for a new link at ${actionData.email}.`}
      >
        <NoEmail />
        <AccountLinks>
          <Link to={paths.signIn()}>Sign in again</Link>
        </AccountLinks>
      </AccountPage>
    );
  return (
    <AccountPage title="Sign in" lead={describeVisit(query)}>
      <AccountForm submit="Sign in" problem={actionData?.problem}>
        <EmailField
          value={actionData?.email}
          error={actionData?.problems?.email}
        />
        <PasswordField error={actionData?.problems?.password} />
      </AccountForm>
      <AccountLinks>
        <Link to={paths.signUp}>Create an account</Link>
        <Link to={paths.forgotPassword}>Forgot your password?</Link>
      </AccountLinks>
    </AccountPage>
  );
}
