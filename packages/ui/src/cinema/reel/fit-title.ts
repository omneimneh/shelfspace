/** The widths that the title font offers, in percent. */
const NARROWEST = 50;
const WIDEST = 150;
/** Sizes are in percent of the screen width. */
const LARGEST = 13.5;
const SMALLEST = 6.8;
const LINE = 90;

/**
 * How wide an average letter is next to the font size, for each font width.
 * Measured in Anybody at weight 900. Measure again after a change of font.
 */
const letterWidth = (stretch: number) => 0.01 + stretch * 0.0072;
const stretchFor = (width: number) => (width - 0.01) / 0.0072;

/** The length of a title in average letters. */
function lengthOf(title: string) {
  const letters = [...title.toUpperCase()].map((letter) => {
    if (/[ .,:!'’I]/.test(letter)) return 0.4;
    if (/[EFLTZ1]/.test(letter)) return 0.8;
    if (/[MW]/.test(letter)) return 1.5;
    return letter === 'N' ? 1.2 : 1;
  });
  return letters.reduce((total, width) => total + width, 0.5);
}

/**
 * Picks a letter width and a size that fill one line.
 * A long title keeps a readable size and wraps instead.
 */
export function fitTitle(title: string) {
  const length = lengthOf(title);
  const ideal = stretchFor(LINE / (length * LARGEST));
  const stretch = Math.round(Math.min(WIDEST, Math.max(NARROWEST, ideal)));
  const size = LINE / (length * letterWidth(stretch));
  const bounded = Math.min(LARGEST, Math.max(SMALLEST, size));
  return { stretch, size: Math.round(bounded * 100) / 100 };
}
