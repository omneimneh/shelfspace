import type { Email } from '../../email/send-email.ts';
import { template } from '../../email/templates.ts';

// The name a member picked never appears here. Someone could put an
// advertisement in it and sign up with the address of a stranger.

const confirm = template('confirm-email');
const joined = template('already-joined');
const reset = template('reset-password');

export function confirmEmail(to: string, link: string): Email {
  return {
    to,
    subject: 'Confirm your email for Shelfspace',
    ...confirm({ link }),
  };
}

export function alreadyJoined(to: string, site: string): Email {
  return {
    to,
    subject: 'You already have a Shelfspace account',
    ...joined({ site }),
  };
}

export function resetPassword(to: string, link: string): Email {
  return {
    to,
    subject: 'Choose a new Shelfspace password',
    ...reset({ link }),
  };
}
