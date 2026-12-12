import { createServer } from 'node:http';
import { readConfig } from './config.ts';
import { connectDatabase } from './database/database.ts';
import { limitEmails } from './email/limit-emails.ts';
import {
  inBackground,
  printEmail,
  sendWithResend,
} from './email/send-email.ts';
import { createAuth } from './features/accounts/auth.ts';
import { keepForgettingVisitors } from './features/accounts/forget-visitors.ts';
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
  sendEmail: inBackground(
    limitEmails({
      database,
      secret: config.authSecret,
      sitePerDay: config.emailsPerDay,
      deliver: resend ? sendWithResend(resend.apiKey, resend.from) : printEmail,
    }),
  ),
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

const stopForgetting = keepForgettingVisitors(database);

for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    stopForgetting();
    server.close(() => database.$disconnect());
    server.closeIdleConnections();
  });
