import { connectDatabase } from '../../src/database/database.ts';
import {
  FEATURED_MOVIES,
  MORE_MOVIES,
  readSeed,
  seedMovies,
} from './seed-movies.ts';

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) throw new Error('Set DATABASE_URL. See .env.example.');

const database = connectDatabase(DATABASE_URL);
try {
  const movies = [FEATURED_MOVIES, MORE_MOVIES].map(readSeed);
  const count = await seedMovies(database, (await Promise.all(movies)).flat());
  console.log(`Added ${count} movies.`);
} finally {
  await database.$disconnect();
}
