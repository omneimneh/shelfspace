import { existsSync } from 'node:fs';

// Not `--env-file`, because watch mode would then watch the folder of that file,
// which is the whole repository, and restart the API for unrelated changes.
const file = new URL('../../.env', import.meta.url);
if (existsSync(file)) process.loadEnvFile(file);
