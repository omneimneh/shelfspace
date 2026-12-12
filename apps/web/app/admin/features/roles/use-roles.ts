import { useOutletContext } from 'react-router';
import type { loadRoles } from './roles.server.ts';

/** The roles that the page around this one has already loaded. */
export const useRoles = () =>
  useOutletContext<Awaited<ReturnType<typeof loadRoles>>>();
