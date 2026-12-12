import { createServer } from 'node:http';
import { readConfig } from './config.ts';
import { connectDatabase } from './database/database.ts';
import { createGraphQLServer } from './graphql/server.ts';

const config = readConfig(process.env);
const database = connectDatabase(config.databaseUrl);
const server = createServer(
  createGraphQLServer({
    database,
    showCriticScores: config.showCriticScores,
    isProduction: config.isProduction,
  }),
);

server.listen(config.port, config.host, () => {
  console.log(`API ready at http://${config.host}:${config.port}/graphql`);
});

for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    server.close(() => database.$disconnect());
    server.closeIdleConnections();
  });
