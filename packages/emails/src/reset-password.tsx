import { EmailLayout, MainButton, Paragraph, PlainLink } from './layout.tsx';

export function ResetPassword({ link }: { link: string }) {
  return (
    <EmailLayout
      title="Pick a new password"
      preview="Choose a new password for your account."
      reason="The link works once, for one hour. If you did not ask for it, ignore this email. Your password has not changed."
    >
      <Paragraph>
        Someone asked for a new password for your account. If that was you,
        choose one now. It signs you out on every device.
      </Paragraph>
      <MainButton href={link}>Choose a new password</MainButton>
      <PlainLink href={link} />
    </EmailLayout>
  );
}
