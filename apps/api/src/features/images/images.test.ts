import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { addMember, type TestMember } from '../../testing/add-member.ts';
import { makeImage } from '../../testing/make-image.ts';
import { startTestApi, type TestApi } from '../../testing/test-api.ts';
import { CURATOR_ROLE_ID } from '../accounts/default-roles.ts';
import { readImage } from './read-size.ts';

let api: TestApi;
let cora: TestMember;
let mia: TestMember;
beforeAll(async () => {
  api = await startTestApi();
  cora = await addMember(api, 'Cora', CURATOR_ROLE_ID);
  mia = await addMember(api, 'Mia');
});
afterAll(() => api.stop());

test('reads the size of a real poster', async () => {
  const file = '../../../../web/public/sample/posters/phantom.webp';
  const bytes = await readFile(new URL(file, import.meta.url));
  expect(readImage(bytes)).toEqual({ type: 'webp', width: 440, height: 689 });
});

test('reads the size of a JPEG', () => {
  const start = [0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0];
  const frame = [0xff, 0xc2, 0, 17, 8, 0x02, 0x94, 0x01, 0xb8, 3, 0, 0];
  expect(readImage(Buffer.from([...start, ...frame]))).toEqual({
    type: 'jpeg',
    width: 440,
    height: 660,
  });
});

test.each(['', '<svg onload="alert(1)">', 'RIFF', 'ÿØ'])(
  'does not take %j for an image',
  (text) => {
    expect(readImage(Buffer.from(text.padEnd(50), 'latin1'))).toBeNull();
  },
);

test('an editor uploads an image that everyone can see', async () => {
  const bytes = makeImage();
  const response = await api.upload(bytes, cora.cookie);
  expect(response.status).toBe(201);
  const { name } = await response.json();
  const image = await api.get(`/images/${name}`);
  expect(image.headers.get('content-type')).toBe('image/webp');
  expect(image.headers.get('x-content-type-options')).toBe('nosniff');
  expect(new Uint8Array(await image.arrayBuffer())).toEqual(bytes);
});

test('refuses uploads from guests and members', async () => {
  expect((await api.upload(makeImage())).status).toBe(401);
  expect((await api.upload(makeImage(), mia.cookie)).status).toBe(403);
});

test('refuses other files, and images that are too large', async () => {
  const upload = async (bytes: Uint8Array<ArrayBuffer>) =>
    (await api.upload(bytes, cora.cookie)).status;
  expect(await upload(new TextEncoder().encode('<script>'.repeat(9)))).toBe(
    415,
  );
  expect(await upload(makeImage(5000, 10))).toBe(415);
  expect(await upload(new Uint8Array(2_000_001))).toBe(413);
});

test.each(['..%2f..%2fpackage.json', '../package.json', 'nothing.webp', ''])(
  'finds no image at %j',
  async (name) => {
    expect((await api.get(`/images/${name}`)).status).toBe(404);
  },
);
