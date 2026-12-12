import { builder } from '../../graphql/builder.ts';

const License = builder.objectRef<{ name: string; url: string | null }>(
  'License',
);
License.implement({
  fields: (t) => ({
    name: t.exposeString('name'),
    url: t.exposeString('url', {
      nullable: true,
      description: 'Empty when the owner gave permission directly.',
    }),
  }),
});

export const Image = builder.prismaObject('Image', {
  fields: (t) => ({
    src: t.exposeString('src'),
    width: t.exposeInt('width'),
    height: t.exposeInt('height'),
    file: t.exposeString('file', {
      description: 'The name of the work at its source.',
    }),
    author: t.exposeString('author', { nullable: true }),
    source: t.exposeString('source'),
    license: t.field({
      type: License,
      nullable: true,
      description: 'Empty when the work is public domain in the United States.',
      select: { licenseName: true, licenseUrl: true },
      resolve: ({ licenseName, licenseUrl }) =>
        licenseName ? { name: licenseName, url: licenseUrl } : null,
    }),
  }),
});
