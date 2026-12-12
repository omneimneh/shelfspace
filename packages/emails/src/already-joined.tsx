import { Link } from 'react-email';
import { EmailLayout, MainButton, Paragraph } from './layout.tsx';
import { colors } from './theme.ts';

export function AlreadyJoined({ site }: { site: string }) {
  return (
    <EmailLayout
      title="You already have a seat"
      preview="This address already has an account."
      reason="If it was not you, ignore this email. Nothing has changed."
    >
      <Paragraph>
        Someone tried to sign up with this address, but it already has an
        account. If it was you, sign in instead.
      </Paragraph>
      <MainButton href={`${site}/sign-in`}>Sign in</MainButton>
      <Paragraph>
        Forgot your password?{' '}
        <Link href={`${site}/forgot-password`} style={{ color: colors.accent }}>
          Choose a new one
        </Link>
      </Paragraph>
    </EmailLayout>
  );
}
