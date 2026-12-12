import { data, Link, redirect } from 'react-router';
import {
  EmailField,
  NameField,
  NewPasswordField,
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
import { getViewer } from '../features/account/viewer.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/sign-up';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Join',
    description:
      'Join to keep a watchlist, mark what you have watched, and make lists of your own.',
    path: paths.signUp,
    isPrivate: true,
  });

export async function loader({ request }: Route.LoaderArgs) {
  if (await getViewer(request)) throw redirect(paths.home);
  return null;
}

type Outcome = {
  name: string;
  email: string;
  problem?: string;
  problems?: Problems;
  isSent?: boolean;
};

const answer = (outcome: Outcome) =>
  data(outcome, { status: outcome.isSent ? 200 : 400 });

export async function action({ request }: Route.ActionArgs) {
  const { values, problems } = await readForm(request, [
    'name',
    'email',
    'newPassword',
  ]);
  const { name, email, newPassword: password } = values;
  if (problems) return answer({ name, email, problems });
  const body = { name, email, password };
  const { ok, code } = await postAuth(request, '/sign-up/email', body);
  if (!ok) return answer({ name, email, problem: explain(code) });
  return answer({ name, email, isSent: true });
}

export default function SignUp({ actionData }: Route.ComponentProps) {
  // A known address gets the same page, so nobody can search for members here.
  if (actionData?.isSent)
    return (
      <AccountPage
        title="Check your email"
        lead={`Look for our link at ${actionData.email}. Open it to finish your account. It works for one hour.`}
      >
        <NoEmail />
        <AccountLinks>
          <Link to={paths.signIn()}>Sign in to get a new link</Link>
        </AccountLinks>
      </AccountPage>
    );
  return (
    <AccountPage
      title="Join"
      lead="Keep the movies you want to watch, and the ones you have seen."
    >
      <AccountForm submit="Create account" problem={actionData?.problem}>
        <NameField
          value={actionData?.name}
          error={actionData?.problems?.name}
        />
        <EmailField
          value={actionData?.email}
          error={actionData?.problems?.email}
        />
        <NewPasswordField error={actionData?.problems?.newPassword} />
      </AccountForm>
      <AccountLinks>
        <Link to={paths.signIn()}>I already have an account</Link>
      </AccountLinks>
    </AccountPage>
  );
}
