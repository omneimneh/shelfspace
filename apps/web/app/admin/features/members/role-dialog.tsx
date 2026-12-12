import { Button } from '@shelfspace/ui/button';
import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Dialog } from '@shelfspace/ui/dialog';
import { describeRole } from '../viewer/permissions.ts';
import type { Member, Role } from './members.server.ts';

export type RoleDialogProps = {
  /** Opens for this member. */
  member: Member | undefined;
  roles: Role[];
  /** What happened after the last pick. */
  note: string | undefined;
  onPick: (role: Role) => void;
  onClose: () => void;
};

export function RoleDialog({
  member,
  roles,
  note,
  onPick,
  onClose,
}: RoleDialogProps) {
  return (
    <Dialog
      title={`Role for ${member?.name ?? ''}`}
      open={member !== undefined}
      onClose={onClose}
    >
      <ChoiceGroup
        label="Role"
        variant="card"
        options={roles.map(({ name, permissions }) => ({
          value: name,
          detail: describeRole(permissions),
        }))}
        value={member ? [member.role.name] : []}
        onChange={([name]) => {
          const role = roles.find((option) => option.name === name);
          if (role) onPick(role);
        }}
      />
      <p role="status" className="mt-4 min-h-6 text-accent">
        {note}
      </p>
      <Button variant="secondary" onClick={onClose} className="mt-3">
        Done
      </Button>
    </Dialog>
  );
}
