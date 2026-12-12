import SchemaBuilder from '@pothos/core';
import ComplexityPlugin from '@pothos/plugin-complexity';
import PrismaPlugin from '@pothos/plugin-prisma';
import type { Database } from '../database/database.ts';
import type PrismaTypes from '../database/pothos-types.ts';
import type { ImageStore } from '../features/images/image-store.ts';
import type { OpenData } from '../features/import/open-data.ts';
import type { Viewer } from '../features/accounts/viewer.ts';
import { getDatamodel } from '../database/pothos-types.ts';

export type Context = {
  database: Database;
  images: ImageStore;
  openData: OpenData;
  showCriticScores: boolean;
  /** Looks up the member on the first call only. */
  viewer: () => Promise<Viewer | null>;
};

export const builder = new SchemaBuilder<{
  Context: Context;
  DefaultFieldNullability: false;
  PrismaTypes: PrismaTypes;
}>({
  plugins: [ComplexityPlugin, PrismaPlugin],
  defaultFieldNullability: false,
  prisma: {
    client: ({ database }) => database,
    dmmf: getDatamodel(),
  },
  // Room for the largest page the site asks for, and not much more.
  complexity: {
    defaultComplexity: 1,
    defaultListMultiplier: 10,
    limit: { complexity: 6000, depth: 8, breadth: 100 },
  },
});

builder.queryType({});
builder.mutationType({});
