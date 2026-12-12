export type ImageFacts = {
  type: 'webp' | 'jpeg';
  width: number;
  height: number;
};

/**
 * Reads the type and size from the first bytes of a WebP or JPEG image.
 * Returns null for anything else, whatever its name or content type says.
 */
export function readImage(bytes: Buffer): ImageFacts | null {
  const size = isWebp(bytes)
    ? { type: 'webp' as const, ...readWebp(bytes) }
    : { type: 'jpeg' as const, ...readJpeg(bytes) };
  const { type, width = 0, height = 0 } = size;
  return width > 0 && height > 0 ? { type, width, height } : null;
}

type Size = { width?: number; height?: number };

const isWebp = (bytes: Buffer) =>
  bytes.length > 30 &&
  bytes.toString('latin1', 0, 4) === 'RIFF' &&
  bytes.toString('latin1', 8, 12) === 'WEBP';

/** See https://developers.google.com/speed/webp/docs/riff_container. */
function readWebp(bytes: Buffer): Size {
  switch (bytes.toString('latin1', 12, 16)) {
    case 'VP8 ':
      return {
        width: bytes.readUInt16LE(26) & 0x3fff,
        height: bytes.readUInt16LE(28) & 0x3fff,
      };
    case 'VP8L': {
      const bits = bytes.readUInt32LE(21);
      return {
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
      };
    }
    case 'VP8X':
      return {
        width: bytes.readUIntLE(24, 3) + 1,
        height: bytes.readUIntLE(27, 3) + 1,
      };
    default:
      return {};
  }
}

/** Walks from marker to marker until the one that holds the size. */
function readJpeg(bytes: Buffer): Size {
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== 0xffd8) return {};
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return {};
    const marker = bytes[at + 1] ?? 0;
    const holdsSize =
      marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (holdsSize)
      return {
        height: bytes.readUInt16BE(at + 5),
        width: bytes.readUInt16BE(at + 7),
      };
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  return {};
}
