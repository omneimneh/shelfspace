import { useState } from 'react';
import { useFetcher } from 'react-router';
import { MemberTable } from '../features/members/member-table.tsx';
import {
  changeMember,
  loadMembers,
} from '../features/members/members.server.ts';
import { RoleDialog } from '../features/members/role-dialog.tsx';
import { adminMeta } from '../features/shell/admin-meta.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import { ListSearch } from '../features/shell/list-search.tsx';
import { PageLinks } from '../features/shell/page-links.tsx';
import type { Route } from './+types/members';

export const meta = () => adminMeta('Members');

export const loader = ({ request }: Route.LoaderArgs) => loadMembers(request);

export async function action({ request }: Route.ActionArgs) {
  return { note: await changeMember(request) };
}

export default function Members({ loaderData }: Route.ComponentProps) {
  const { search, page, pageCount, members, roles } = loaderData;
  const change = useFetcher<typeof action>();
  const [picking, setPicking] = useState<string>();
  const [isFresh, setIsFresh] = useState(true);
  const note = change.state === 'idle' ? change.data?.note : undefined;

  const send = (fields: Record<string, string>) => {
    setIsFresh(false);
    change.submit(fields, { method: 'post' });
  };
  return (
    <AdminPage
      title="Members"
      note={note ?? 'A role decides what a member can do.'}
    >
      <div className="mt-7">
        <ListSearch label="Search by name or email" words={search} />
      </div>
      {members.length ? (
        <div className="mt-5">
          <MemberTable
            members={members}
            onPickRole={({ id }) => {
              setIsFresh(true);
              setPicking(id);
            }}
            onSuspend={({ id }) => send({ intent: 'suspend', memberId: id })}
            onRestore={({ id }) => send({ intent: 'restore', memberId: id })}
          />
        </div>
      ) : (
        <p className="mt-8 text-lg">No members match this search.</p>
      )}
      <PageLinks page={page} pageCount={pageCount} />
      <RoleDialog
        member={members.find(({ id }) => id === picking)}
        roles={roles}
        note={isFresh ? undefined : note}
        onPick={(role) =>
          picking &&
          send({
            intent: 'role',
            memberId: picking,
            roleId: role.id,
          })
        }
        onClose={() => setPicking(undefined)}
      />
    </AdminPage>
  );
}
