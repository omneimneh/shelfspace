/** The smallest file that looks like a WebP image of this size. */
export function makeImage(width = 440, height = 660) {
  const bytes = new Uint8Array(40);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('RIFF'), 0);
  bytes.set(new TextEncoder().encode('WEBPVP8X'), 8);
  view.setUint32(24, width - 1, true);
  view.setUint16(27, height - 1, true);
  return bytes;
}
