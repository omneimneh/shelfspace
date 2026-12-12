/**
 * Serves the built site. The stock React Router server also logs full addresses,
 * and those hold the secret tokens of email links. This one never does.
 */
import { createRequestHandler } from '@react-router/express';
import compression from 'compression';
import express from 'express';
import * as build from './build/server/index.js';
import { limitBody } from './limit-body.js';

const { SITE_URL, HOST = 'localhost', PORT = '3000' } = process.env;
if (!SITE_URL) throw new Error('Set SITE_URL. See .env.example.');
const site = new URL(SITE_URL);

const headers = {
  'x-content-type-options': 'nosniff',
  // Old browsers do not know frame-ancestors. See app/entry.server.tsx.
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'cross-origin-opener-policy': 'same-origin',
  'permissions-policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  ...(site.protocol === 'https:'
    ? { 'strict-transport-security': 'max-age=31536000' }
    : {}),
};

const app = express();
app.disable('x-powered-by');
app.use((_request, response, next) => {
  response.set(headers);
  next();
});
// Redirects and errors carry no page, so the tag on admin pages is not enough.
app.use('/admin', (_request, response, next) => {
  response.set('x-robots-tag', 'noindex');
  next();
});
app.use(limitBody);
app.use(compression());
app.use(
  '/assets',
  express.static('build/client/assets', { immutable: true, maxAge: '1y' }),
);
app.use(express.static('build/client', { maxAge: '1d' }));
app.use(
  createRequestHandler({
    // The host handles https, so the framework sees http and would refuse every form.
    build: { ...build, allowedActionOrigins: [site.host] },
    mode: 'production',
  }),
);

const server = app.listen(Number(PORT), HOST, (error) => {
  if (error) throw error;
  console.log(`Site ready at http://${HOST}:${PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    server.close();
    server.closeIdleConnections();
  });
