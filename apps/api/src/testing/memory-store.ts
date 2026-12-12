import type { ImageStore } from '../features/images/image-store.ts';

/** Keeps images in memory, so tests need no bucket. */
export function createMemoryStore() {
  const pending = new Map<string, Buffer>();
  const saved = new Map<string, Buffer>();
  const store: ImageStore = {
    save: async (name, bytes) => void pending.set(name, bytes),
    keep: async (name) => {
      const bytes = pending.get(name);
      if (!bytes) throw new Error('There is no such image.');
      saved.set(name, bytes);
    },
    read: async (name) => saved.get(name) ?? pending.get(name) ?? null,
    remove: async (name) => {
      saved.delete(name);
      pending.delete(name);
    },
  };
  /** Does what the rule of a real bucket does each day. */
  const cleanUp = () => pending.clear();
  return { ...store, cleanUp };
}
