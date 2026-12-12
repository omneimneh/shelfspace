import { TextField } from '@shelfspace/ui/text-field';

type FieldProps = { value?: string | undefined; error?: string | undefined };

export function NameField({ value, error }: FieldProps) {
  return (
    <TextField
      label="Name"
      name="name"
      autoComplete="name"
      hint="Other members may see this name."
      defaultValue={value}
      error={error}
    />
  );
}

export function EmailField({ value, error }: FieldProps) {
  return (
    <TextField
      label="Email"
      name="email"
      type="email"
      autoComplete="email"
      defaultValue={value}
      error={error}
    />
  );
}

export function PasswordField({ error }: { error?: string | undefined }) {
  return (
    <TextField
      label="Password"
      name="password"
      type="password"
      autoComplete="current-password"
      error={error}
    />
  );
}

export function NewPasswordField({ error }: { error?: string | undefined }) {
  return (
    <TextField
      label="New password"
      name="newPassword"
      type="password"
      autoComplete="new-password"
      hint="Use 12 or more characters. A few random words work well."
      error={error}
    />
  );
}
