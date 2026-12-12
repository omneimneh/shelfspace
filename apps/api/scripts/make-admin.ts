import { connectDatabase } from '../src/database/database.ts';
import { ADMIN_ROLE_ID } from '../src/features/accounts/default-roles.ts';

// There is no default admin account, because its password would be public.
const [email] = process.argv.slice(2);
const { DATABASE_URL } = process.env;
if (!email || !DATABASE_URL)
  throw new Error('Set DATABASE_URL, and pass the email of a member.');

const database = connectDatabase(DATABASE_URL);
const { count } = await database.user.updateMany({
  where: { email: email.toLowerCase(), emailVerified: true },
  data: { roleId: ADMIN_ROLE_ID },
});
await database.$disconnect();
if (count === 0) {
  console.error('No member has confirmed this email. Sign up first.');
  process.exitCode = 1;
} else console.log('This member is now an admin.');
