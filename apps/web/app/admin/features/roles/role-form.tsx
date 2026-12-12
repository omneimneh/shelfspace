import { Button } from '@shelfspace/ui/button';
import { Switch } from '@shelfspace/ui/switch';
import { TextField } from '@shelfspace/ui/text-field';
import type { ReactNode } from 'react';
import { Form, useNavigation } from 'react-router';
import { type Permission, permissionGroups } from '../viewer/permissions.ts';
import type { Outcome } from '../viewer/outcome.server.ts';
import type { Role } from './roles.server.ts';

export type RoleFormProps = {
  /** Leave it out for a new role. */
  role?: Role;
  ownPermissions: Permission[];
  outcome: Outcome | undefined;
  submit: string;
  /** Goes next to the submit button. */
  children?: ReactNode;
};

export function RoleForm({
  role,
  ownPermissions,
  outcome,
  submit,
  children,
}: RoleFormProps) {
  const isBusy = useNavigation().state !== 'idle';
  const isLocked = role ? role.isFixed || !role.canGrant : false;
  return (
    <Form method="post" className="bg-panel p-5 md:p-6">
      {isLocked ? <p className="mb-5 max-w-xl">{explainLock(role)}</p> : null}
      <div className="max-w-sm">
        <TextField
          label="Role name"
          name="name"
          defaultValue={role?.name}
          disabled={isLocked}
          maxLength={40}
          required
          autoComplete="off"
        />
      </div>
      {permissionGroups.map(({ name, items }) => (
        <fieldset key={name} className="mt-7">
          <legend className="text-xl font-extrabold">{name}</legend>
          {items.map(({ permission, name, detail }) => (
            <Switch
              key={permission}
              name="permission"
              value={permission}
              label={name}
              description={detail}
              defaultChecked={role?.permissions.includes(permission) ?? false}
              disabled={isLocked || !ownPermissions.includes(permission)}
              className="border-b border-line py-3"
            />
          ))}
        </fieldset>
      ))}
      <p
        role="status"
        className={`mt-5 min-h-6 ${outcome?.problem ? 'text-danger' : 'text-accent'}`}
      >
        {outcome?.problem ?? outcome?.note}
      </p>
      {isLocked ? null : (
        <div className="mt-2 flex flex-wrap gap-3">
          <Button type="submit" disabled={isBusy}>
            {submit}
          </Button>
          {children}
        </div>
      )}
    </Form>
  );
}

function explainLock(role: Role | undefined) {
  if (!role?.isFixed)
    return 'This role can do more than you, so you cannot change it.';
  return role.permissions.length
    ? 'Admins can always do everything, so nobody gets locked out.'
    : 'Everyone who joins gets this role, so it never opens admin.';
}
