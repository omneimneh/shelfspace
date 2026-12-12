import type { Email } from '../../email/send-email.ts';

// The name a member picked never appears here. Someone could put an
// advertisement in it and sign up with the address of a stranger.

export function confirmEmail(to: string, link: string): Email {
  return {
    to,
    subject: 'Confirm your email for Shelfspace',
    text: `Open this link to finish your Shelfspace account:\n\n${link}\n\nIt works for one hour. If you did not sign up, ignore this email.`,
  };
}

export function alreadyJoined(to: string, siteUrl: string): Email {
  return {
    to,
    subject: 'You already have a Shelfspace account',
    text: `Someone tried to sign up with this address, which already has an account.\n\nIf it was you, sign in: ${siteUrl}/sign-in\nOr choose a new password: ${siteUrl}/forgot-password\n\nIf it was not you, ignore this email. Nothing has changed.`,
  };
}

export function resetPassword(to: string, link: string): Email {
  return {
    to,
    subject: 'Choose a new Shelfspace password',
    text: `Open this link to choose a new password:\n\n${link}\n\nIt works once, for one hour. If you did not ask for it, ignore this email. Your password has not changed.`,
  };
}
