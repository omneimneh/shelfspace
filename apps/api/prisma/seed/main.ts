import { readConfig } from '../../src/config.ts';
import { connectDatabase } from '../../src/database/database.ts';
import { seedMovies } from './seed-movies.ts';

const database = connectDatabase(readConfig(process.env).databaseUrl);
try {
  const count = await seedMovies(database);
  console.log(`Added ${count} movies.`);
} finally {
  await database.$disconnect();
}
