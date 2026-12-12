import { createServer } from 'node:http';
import { readConfig } from './config.ts';
import { connectDatabase } from './database/database.ts';
import { printEmail, sendWithResend } from './email/send-email.ts';
import { createAuth } from './features/accounts/auth.ts';
import { createBucketStore } from './features/images/image-store.ts';
import { createWikidata } from './features/import/wikidata-movies.ts';
import { createGraphQLServer } from './graphql/server.ts';

const config = readConfig(process.env);
const database = connectDatabase(config.databaseUrl);
const { resend } = config;
const auth = createAuth({
  database,
  secret: config.authSecret,
  siteUrl: config.siteUrl,
  sendEmail: resend ? sendWithResend(resend.apiKey, resend.from) : printEmail,
});
const server = createServer(
  createGraphQLServer({
    database,
    auth,
    images: createBucketStore(config.imageBucket),
    openData: createWikidata(`MovieLibrary/1.0 (${config.contactUrl})`),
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
