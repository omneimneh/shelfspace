import { graphql, type ResultOf } from '@shelfspace/api-client/graphql';
import { FixableError } from '@shelfspace/api-client/request.server';
import { ask } from '../viewer/ask.server.ts';

const PAGE_SIZE = 50;
const LONGEST_SEARCH = 100;

const MembersQuery = graphql(`
  query Members($search: String!, $limit: Int!, $offset: Int!) {
    members(search: $search, limit: $limit, offset: $offset) {
      totalCount
      members {
        id
        name
        email
        isConfirmed
        isSuspended
        joinedAt
        canManage
        role {
          id
          name
        }
      }
    }
    roles {
      id
      name
      permissions
      canGrant
    }
  }
`);

type Result = ResultOf<typeof MembersQuery>;
export type Member = Result['members']['members'][number];
export type Role = Result['roles'][number];

export async function loadMembers(request: Request) {
  const query = new URL(request.url).searchParams;
  const search = (query.get('q') ?? '').trim().slice(0, LONGEST_SEARCH);
  const asked = Number(query.get('page') ?? 1);
  const page = Number.isInteger(asked) && asked > 0 && asked < 1000 ? asked : 1;
  const { members, roles } = await ask(request, MembersQuery, {
    search,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  return {
    search,
    page,
    pageCount: Math.max(1, Math.ceil(members.totalCount / PAGE_SIZE)),
    totalCount: members.totalCount,
    members: members.members,
    roles: roles.filter(({ canGrant }) => canGrant),
  };
}

const SetRole = graphql(`
  mutation SetMemberRole($memberId: ID!, $roleId: ID!) {
    member: setMemberRole(memberId: $memberId, roleId: $roleId) {
      name
      role {
        name
      }
    }
  }
`);
const Suspend = graphql(`
  mutation SuspendMember($memberId: ID!) {
    member: suspendMember(memberId: $memberId) {
      name
    }
  }
`);
const Restore = graphql(`
  mutation RestoreMember($memberId: ID!) {
    member: restoreMember(memberId: $memberId) {
      name
    }
  }
`);

/** Changes one member, and says what happened. */
export async function changeMember(request: Request) {
  const form = await request.formData();
  const memberId = String(form.get('memberId') ?? '');
  try {
    switch (form.get('intent')) {
      case 'role': {
        const roleId = String(form.get('roleId') ?? '');
        const { member } = await ask(request, SetRole, { memberId, roleId });
        return `The role of ${member.name} is now ${member.role.name}.`;
      }
      case 'suspend': {
        const { member } = await ask(request, Suspend, { memberId });
        return `${member.name} is signed out and cannot sign in.`;
      }
      case 'restore': {
        const { member } = await ask(request, Restore, { memberId });
        return `${member.name} can sign in again.`;
      }
      default:
        return 'Nothing changed. Please try again.';
    }
  } catch (error) {
    if (error instanceof FixableError) return error.message;
    throw error;
  }
}
