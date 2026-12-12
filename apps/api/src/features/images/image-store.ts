import { AwsClient } from 'aws4fetch';

/** Where uploaded images live. Names never repeat, and images never change. */
export type ImageStore = {
  /** Stores a new image for a day or two, until something keeps it. */
  save: (name: string, bytes: Buffer<ArrayBuffer>) => Promise<void>;
  /** Stores the image for good. It must be there already. */
  keep: (name: string) => Promise<void>;
  /** Finds kept and new images. Returns null when no image has this name. */
  read: (name: string) => Promise<Buffer | null>;
  remove: (name: string) => Promise<void>;
};

/** Only names that we made ourselves, so nothing else in a bucket is reachable. */
const NAME = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}\.(webp|jpeg)$/;

export const isImageName = (name: string) => NAME.test(name);

export const typeOfImage = (name: string) => `image/${name.split('.')[1]}`;

export type BucketSettings = { url: string; keyId: string; key: string };

/** A rule of the bucket empties this folder, so forgotten uploads go away. */
const NEW = 'pending';
const KEPT = 'saved';

const LONGEST_WAIT = 10_000;

/** Keeps images in a private bucket with the S3 API, such as Backblaze B2. */
export function createBucketStore({
  url,
  keyId,
  key,
}: BucketSettings): ImageStore {
  const client = new AwsClient({
    accessKeyId: keyId,
    secretAccessKey: key,
    service: 's3',
    retries: 2,
  });
  const call = async (name: string, init: RequestInit, allowed: number[]) => {
    const response = await client.fetch(`${url}/${name}`, {
      ...init,
      signal: AbortSignal.timeout(LONGEST_WAIT),
    });
    if (!response.ok && !allowed.includes(response.status))
      throw new Error(`The image store answered ${response.status}.`);
    return response;
  };
  const bucket = url.split('/').at(-1);
  return {
    async save(name, bytes) {
      const headers = { 'content-type': typeOfImage(name) };
      await call(`${NEW}/${name}`, { method: 'PUT', headers, body: bytes }, []);
    },
    async keep(name) {
      const headers = { 'x-amz-copy-source': `/${bucket}/${NEW}/${name}` };
      await call(`${KEPT}/${name}`, { method: 'PUT', headers }, []);
    },
    async read(name) {
      for (const folder of [KEPT, NEW]) {
        const response = await call(`${folder}/${name}`, {}, [404]);
        if (response.ok) return Buffer.from(await response.arrayBuffer());
        await response.body?.cancel();
      }
      return null;
    },
    async remove(name) {
      for (const folder of [KEPT, NEW])
        await call(`${folder}/${name}`, { method: 'DELETE' }, [404]);
    },
  };
}
