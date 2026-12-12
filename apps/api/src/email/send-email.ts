export type Email = {
  to: string;
  subject: string;
  html: string;
  /** The same message for mail apps that do not show designs. */
  text: string;
};

export type DeliverEmail = (email: Email) => Promise<void>;

/** Returns at once. Waiting would show callers whether an account exists. */
export type SendEmail = (email: Email) => void;

export function inBackground(deliver: DeliverEmail): SendEmail {
  return (email) => {
    deliver(email).catch((error: unknown) => {
      console.error('An email was not sent:', error);
    });
  };
}

/** Prints the email. Emails hold sign-in links, so production never uses this. */
export const printEmail: DeliverEmail = async ({ to, subject, text }) => {
  console.log(`\n--- Email to ${to} ---\n${subject}\n\n${text}\n---\n`);
};

export function sendWithResend(apiKey: string, from: string): DeliverEmail {
  return async (email) => {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ from, ...email }),
      signal: AbortSignal.timeout(10_000),
    });
    // The answer can repeat the address, so only the status is logged.
    if (!response.ok) throw new Error(`Resend answered ${response.status}.`);
  };
}
