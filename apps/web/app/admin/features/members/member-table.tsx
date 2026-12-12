import { Button } from '@shelfspace/ui/button';
import { Table, type TableColumn } from '@shelfspace/ui/table';
import type { Member } from './members.server.ts';

export type MemberTableProps = {
  members: Member[];
  onPickRole: (member: Member) => void;
  onSuspend: (member: Member) => void;
  onRestore: (member: Member) => void;
};

const joined = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function MemberTable({
  members,
  onPickRole,
  onSuspend,
  onRestore,
}: MemberTableProps) {
  const columns: TableColumn<Member>[] = [
    {
      header: 'Member',
      cell: (member) => (
        <>
          <strong className="block text-[17px] font-semibold wrap-anywhere">
            {member.name}
          </strong>
          <span className="block wrap-anywhere text-muted">{member.email}</span>
          <span className="md:hidden">
            <Status member={member} />
          </span>
        </>
      ),
    },
    {
      header: 'Role',
      wideOnly: true,
      cell: (member) => <Status member={member} />,
    },
    {
      header: 'Joined',
      wideOnly: true,
      cell: ({ joinedAt }) => joined.format(new Date(joinedAt)),
    },
    {
      header: 'Actions',
      hideHeader: true,
      alignEnd: true,
      cell: (member) =>
        member.canManage ? (
          <span className="inline-flex flex-wrap justify-end gap-2">
            {member.isConfirmed && !member.isSuspended ? (
              <Button
                variant="secondary"
                size="small"
                aria-label={`Change the role of ${member.name}`}
                onClick={() => onPickRole(member)}
              >
                Change role
              </Button>
            ) : null}
            {member.isSuspended ? (
              <Button
                variant="secondary"
                size="small"
                aria-label={`Restore ${member.name}`}
                onClick={() => onRestore(member)}
              >
                Restore
              </Button>
            ) : (
              <Button
                variant="quiet"
                size="small"
                aria-label={`Suspend ${member.name}`}
                onClick={() => onSuspend(member)}
              >
                Suspend
              </Button>
            )}
          </span>
        ) : null,
    },
  ];
  return (
    <Table
      label="Members"
      columns={columns}
      rows={members}
      rowKey={({ id }) => id}
    />
  );
}

function Status({ member }: { member: Member }) {
  if (member.isSuspended) return <span className="text-danger">Suspended</span>;
  return (
    <>
      {member.role.name}
      {member.isConfirmed ? null : (
        <span className="block text-[15px] text-muted">
          Email not confirmed
        </span>
      )}
    </>
  );
}
