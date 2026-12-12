# Members and roles in admin

Admins find members, change their roles, and suspend them. They also create roles and choose what each one can do.

## Code map
- `apps/api/src/features/accounts/access.ts`: the permission checks that every admin feature uses
- `apps/api/src/features/members/`, `apps/api/src/features/roles/`: the queries, changes, and rules
- `apps/web/app/admin/features/viewer/`: who is signed in, and the names of the permissions
- `apps/web/app/admin/features/members/`, `apps/web/app/admin/features/roles/`: the pages' parts and their calls to the API
- `apps/web/app/admin/features/shell/`: the header, page frame, and page links

## How it works
1. Every admin page asks the API as the visitor. Guests go to sign in, and others without permission get status 403.
2. The API checks the permission again for each query and change. Hidden links and buttons are only a convenience.
3. A search and the page number stay in the address. The API searches, sorts, and splits the list into pages.

## Rules
- Nobody can give a permission that they do not have.
- Nobody can change or suspend a member, or change a role, that can do more than they can.
- The last admin who is not suspended keeps the role and the account. Changes to members run one at a time, so two admins cannot remove each other.
- The Member role never has permissions, because everyone who signs up gets it. The Admin role always has all of them.
- Only members who confirmed their email can get another role. Anyone could sign up with the address of someone important.
- A suspension ends every session. Nobody can suspend themselves.
- A role can be deleted only when no member has it.

## Add a permission
1. Add it to `Permission` in `schema.prisma`. In the migration, add it to the Admin role too.
2. Describe it in `apps/web/app/admin/features/viewer/permissions.ts`.
3. Call `requirePermission` in the API, and add its page to `features/shell/areas.ts`.

## Test
`pnpm --filter @shelfspace/api test members roles`
`pnpm --filter @shelfspace/web test admin`
