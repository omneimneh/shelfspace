export type Email = {
  to: string;
  subject: string;
  html: string;
  /** The same message for mail apps that do not show designs. */
  text: string;
};

/** Sends in the background. Waiting would show callers whether an account exists. */
export type SendEmail = (email: Email) => void;

/** Prints the email. Emails hold sign-in links, so production never uses this. */
export const printEmail: SendEmail = ({ to, subject, text }) => {
  console.log(`\n--- Email to ${to} ---\n${subject}\n\n${text}\n---\n`);
};

export function sendWithResend(apiKey: string, from: string): SendEmail {
  return (email) => {
    deliver(apiKey, { from, ...email }).catch((error: unknown) => {
      console.error('An email was not sent:', error);
    });
  };
}

async function deliver(apiKey: string, email: Email & { from: string }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(email),
    signal: AbortSignal.timeout(10_000),
  });
  // The answer can repeat the address, so only the status is logged.
  if (!response.ok) throw new Error(`Resend answered ${response.status}.`);
}
