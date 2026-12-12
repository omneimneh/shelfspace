import { AwsClient } from 'aws4fetch';

/** Where uploaded images live. Names never repeat, and images never change. */
export type ImageStore = {
  save: (name: string, bytes: Buffer<ArrayBuffer>) => Promise<void>;
  /** Returns null when no image has this name. */
  read: (name: string) => Promise<Buffer | null>;
  remove: (name: string) => Promise<void>;
};

/** Only names that we made ourselves, so nothing else in a bucket is reachable. */
const NAME = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}\.(webp|jpeg)$/;

export const isImageName = (name: string) => NAME.test(name);

export const typeOfImage = (name: string) => `image/${name.split('.')[1]}`;

export type BucketSettings = { url: string; keyId: string; key: string };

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
  return {
    async save(name, bytes) {
      const headers = { 'content-type': typeOfImage(name) };
      await call(name, { method: 'PUT', headers, body: bytes }, []);
    },
    async read(name) {
      const response = await call(name, {}, [404]);
      return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
    },
    async remove(name) {
      await call(name, { method: 'DELETE' }, [404]);
    },
  };
}
