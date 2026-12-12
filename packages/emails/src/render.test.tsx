import { render } from 'react-email';
import { expect, test } from 'vitest';
import { AlreadyJoined } from './already-joined.tsx';
import { ConfirmEmail } from './confirm-email.tsx';
import { ResetPassword } from './reset-password.tsx';

/** The API replaces each `{{name}}` with a value. */
const emails = {
  'confirm-email': <ConfirmEmail link="{{link}}" />,
  'reset-password': <ResetPassword link="{{link}}" />,
  'already-joined': <AlreadyJoined site="{{site}}" />,
};

const file = (name: string) => `../../../apps/api/src/email/templates/${name}`;

// These files are what the API sends. `pnpm emails` writes them again.
test.each(Object.entries(emails))(
  'the API has the latest design of %s',
  async (name, email) => {
    const html = await render(email, { pretty: true });
    const text = await render(email, { plainText: true });
    await expect(html).toMatchFileSnapshot(file(`${name}.html`));
    await expect(text).toMatchFileSnapshot(file(`${name}.txt`));
  },
);
