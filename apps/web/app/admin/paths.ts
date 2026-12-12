/** Every address that admin links to. */
export const paths = {
  home: '/admin',
  members: '/admin/members',
  roles: '/admin/roles',
  newRole: '/admin/roles/new',
  role: (id: string) => `/admin/roles/${id}`,
  // These belong to the site. Update them if admin moves to its own address.
  site: '/',
  signOut: '/sign-out',
  signIn: (next: string) => `/sign-in?${new URLSearchParams({ next })}`,
};
