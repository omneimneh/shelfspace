import type { Prisma } from '../../database/generated/client.ts';
import type { Context } from '../../graphql/builder.ts';
import { IMAGE_PATH } from './image-routes.ts';
import { isImageName } from './image-store.ts';

/** The store answers within 10 seconds, or fails. */
const LONGEST_CHANGE = 15_000;

/**
 * Keeps a new image for good, together with the change that uses it. Either
 * both happen or neither does, and the editor can try once more.
 */
export async function withKeptImage<Saved>(
  { database, images }: Context,
  src: string | undefined,
  change: (database: Prisma.TransactionClient) => Promise<Saved>,
): Promise<Saved> {
  const name = src && toUploadName(src);
  if (!name) return change(database);
  return database.$transaction(
    async (transaction) => {
      const saved = await change(transaction);
      await images.keep(name);
      return saved;
    },
    { timeout: LONGEST_CHANGE },
  );
}

/** Images that came with the app stay, because the app may still need them. */
export async function removeUpload({ images }: Context, src: string) {
  const name = toUploadName(src);
  // The change is saved already, so a leftover file must not look like a failure.
  if (name)
    await images
      .remove(name)
      .catch((error) => console.error('An old image stays stored.', error));
}

function toUploadName(src: string) {
  const name = src.slice(IMAGE_PATH.length);
  return src.startsWith(IMAGE_PATH) && isImageName(name) ? name : null;
}
