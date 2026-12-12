import type { ImageStore } from '../features/images/image-store.ts';

/** Keeps images in memory, so tests need no bucket. */
export function createMemoryStore(): ImageStore {
  const files = new Map<string, Buffer>();
  return {
    save: async (name, bytes) => void files.set(name, bytes),
    read: async (name) => files.get(name) ?? null,
    remove: async (name) => void files.delete(name),
  };
}
