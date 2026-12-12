import { randomUUID } from 'node:crypto';
import type { Plugin } from 'graphql-yoga';
import type { Database } from '../../database/database.ts';
import type { Auth } from '../accounts/auth.ts';
import { findViewer } from '../accounts/viewer.ts';
import { type ImageStore, isImageName, typeOfImage } from './image-store.ts';
import { readImage } from './read-size.ts';

const LONGEST_SIDE = 4096;

/** A page turns `/images/<name>` into a picture, and the API stores the name. */
export const IMAGE_PATH = '/images/';

/** Takes new images from editors, and gives stored images to everyone. */
export function imageRoutes(
  auth: Auth,
  database: Database,
  images: ImageStore,
): Plugin {
  async function upload(request: Request) {
    const viewer = await findViewer(auth, database, request.headers);
    if (!viewer) return { status: 401 };
    if (!viewer.permissions.includes('EDIT_MOVIES')) return { status: 403 };
    const bytes = Buffer.from(await request.arrayBuffer());
    const facts = readImage(bytes);
    if (!facts || Math.max(facts.width, facts.height) > LONGEST_SIDE)
      return { status: 415 };
    const name = `${randomUUID()}.${facts.type}`;
    await images.save(name, bytes);
    return { status: 201, body: JSON.stringify({ name }) };
  }

  return {
    async onRequest({ request, url, endResponse, fetchAPI }) {
      const { Response } = fetchAPI;
      if (request.method === 'POST' && url.pathname === '/images') {
        const { status, body } = await upload(request);
        return endResponse(new Response(body ?? null, { status }));
      }
      if (request.method !== 'GET' || !url.pathname.startsWith(IMAGE_PATH))
        return;
      const name = url.pathname.slice(IMAGE_PATH.length);
      const bytes = isImageName(name) ? await images.read(name) : null;
      if (!bytes) return endResponse(new Response(null, { status: 404 }));
      endResponse(
        new Response(new Uint8Array(bytes), {
          headers: {
            'content-type': typeOfImage(name),
            'cache-control': 'public, max-age=31536000, immutable',
            'x-content-type-options': 'nosniff',
          },
        }),
      );
    },
  };
}
