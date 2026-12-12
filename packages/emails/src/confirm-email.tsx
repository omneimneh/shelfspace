import { EmailLayout, MainButton, Paragraph, PlainLink } from './layout.tsx';

export function ConfirmEmail({ link }: { link: string }) {
  return (
    <EmailLayout
      title="Your seat is waiting"
      preview="Confirm your email to finish your account."
      reason="The link works for one hour. Too late? Sign in to get a new one. If you did not sign up, ignore this email."
    >
      <Paragraph>
        Confirm that this address is yours. Then sign in, and start your
        watchlist.
      </Paragraph>
      <MainButton href={link}>Confirm my email</MainButton>
      <PlainLink href={link} />
    </EmailLayout>
  );
}
