import { createServer } from 'node:http';
import {
  ADMIN_ROLE_ID,
  MEMBER_ROLE_ID,
} from '../features/accounts/default-roles.ts';
import { addMember } from './add-member.ts';
import { startTestApi } from './test-api.ts';

/**
 * Runs the API for the journey tests in apps/e2e, with nothing to install.
 * All data is in memory and gone at the end. `/emails` lists what it would send.
 */
const { SITE_URL, PORT } = process.env;
if (!SITE_URL || !PORT) throw new Error('Set SITE_URL and PORT.');

const api = await startTestApi(SITE_URL);
await addMember(api, 'Ada', ADMIN_ROLE_ID);
await addMember(api, 'Mia', MEMBER_ROLE_ID);
await api.database.rateLimit.deleteMany();

createServer((request, response) => {
  if (request.url === '/emails') response.end(JSON.stringify(api.emails));
  else void api.server(request, response);
}).listen(Number(PORT), '127.0.0.1');
