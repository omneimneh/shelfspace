const SHORTEST_PASSWORD = 12;
const LONGEST_PASSWORD = 128;
const LONGEST_NAME = 80;

export type Field = 'name' | 'email' | 'password' | 'newPassword';
export type Problems = Partial<Record<Field, string>>;

/** Returns what to fix, or nothing. The API checks the same limits again. */
const checks: Record<Field, (value: string) => string | undefined> = {
  name: (value) => {
    if (!value) return 'Enter a name.';
    if (value.length > LONGEST_NAME)
      return `Use ${LONGEST_NAME} characters or fewer.`;
  },
  email: (value) => {
    if (!/^\S+@\S+\.\S+$/.test(value))
      return 'Enter an email address, such as name@example.com.';
  },
  password: (value) => {
    if (!value) return 'Enter your password.';
  },
  newPassword: (value) => {
    if (value.length < SHORTEST_PASSWORD)
      return `Use ${SHORTEST_PASSWORD} or more characters.`;
    if (value.length > LONGEST_PASSWORD)
      return `Use ${LONGEST_PASSWORD} characters or fewer.`;
  },
};

/** Reads the named fields, and explains each one that needs a change. */
export async function readForm<Name extends Field>(
  request: Request,
  fields: Name[],
) {
  const form = await request.formData();
  const values = {} as Record<Name, string>;
  const problems: Problems = {};
  for (const field of fields) {
    const value = form.get(field);
    const text = typeof value === 'string' ? value : '';
    // Spaces count in a password.
    const isPassword = field === 'password' || field === 'newPassword';
    values[field] = isPassword ? text : text.trim();
    const problem = checks[field](values[field]);
    if (problem) problems[field] = problem;
  }
  const hasProblems = Object.keys(problems).length > 0;
  return { values, problems: hasProblems ? problems : undefined };
}

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    'This email and password do not match. Try again, or choose a new password.',
  ACCOUNT_SUSPENDED: 'This account is suspended, so it cannot sign in.',
  TOO_MANY_TRIES: 'Too many tries. Please wait a while, and then try again.',
  INVALID_TOKEN: 'This link no longer works. Ask for a new one.',
};

export function explain(code: string | undefined) {
  return (
    (code && messages[code]) ||
    'That did not work. Please check your answers and try again.'
  );
}
