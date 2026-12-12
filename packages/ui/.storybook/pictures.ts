/** Drawn pictures, so stories need no licensed images. */
export function drawPicture(color: string, width: number, height: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#14100c"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="68%" cy="34%" r="18%" fill="#f6efe2" opacity=".8"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const colors = ['#e2502a', '#1238e8', '#86c440', '#f39a1f', '#8a4fc0'];

export const posters = colors.map((color, index) => {
  const height = 600 + index * 25;
  return { src: drawPicture(color, 440, height), width: 440, height };
});

export const frames = colors.slice(0, 3).map((color, index) => ({
  title: `Movie ${index + 1}`,
  src: drawPicture(color, 1600, 900),
  focus: '50% 50%',
  focusSmall: '60% 0%',
}));
