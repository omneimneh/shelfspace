/** Twice the widest poster on the site, for sharp screens. */
const WIDEST = 880;
const QUALITY = 0.85;

/**
 * Makes a poster smaller, and finds the color of its light.
 * Drawing it again also drops hidden facts, such as where a photo was taken.
 */
export async function preparePoster(file: File) {
  const image = await createImageBitmap(file);
  const width = Math.min(WIDEST, image.width);
  const height = Math.round((image.height * width) / image.width);
  const canvas = draw(image, width, height);
  const blob =
    (await encode(canvas, 'image/webp')) ??
    (await encode(canvas, 'image/jpeg'));
  if (!blob) throw new Error('This browser cannot save the image.');
  const glow = findGlow(draw(image, 16, 24));
  image.close();
  return { file: new File([blob], 'poster', { type: blob.type }), glow };
}

function draw(image: ImageBitmap, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
  return canvas;
}

/** Browsers that cannot write a format give PNG instead, so check the type. */
const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob?.type === type ? blob : null),
      type,
      QUALITY,
    );
  });

function findGlow(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return undefined;
  return mixGlow(context.getImageData(0, 0, canvas.width, canvas.height).data);
}

/** Mixes the pixels into one bright color. Vivid pixels count more. */
export function mixGlow(pixels: ArrayLike<number>) {
  const sum = [0, 0, 0];
  for (let at = 0; at < pixels.length; at += 4) {
    const color = [pixels[at] ?? 0, pixels[at + 1] ?? 0, pixels[at + 2] ?? 0];
    const weight = (Math.max(...color) - Math.min(...color)) ** 2 + 1;
    color.forEach((value, index) => {
      sum[index] = (sum[index] ?? 0) + value * weight;
    });
  }
  const brightest = Math.max(...sum) || 1;
  const toHex = (value: number) =>
    Math.round((value / brightest) * 224)
      .toString(16)
      .padStart(2, '0');
  return `#${sum.map(toHex).join('')}`;
}
