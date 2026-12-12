import { create } from 'storybook/theming/create';

// Storybook cannot read CSS variables here, so these repeat styles.css.
const background = '#0a0908';
const panel = '#1b1713';
const control = '#26211c';
const line = '#3a332c';
const foreground = '#f6efe2';
const muted = '#b9ad9c';
const accent = '#ffb23e';

export const theme = create({
  base: 'dark',
  brandTitle: 'Shelfspace design system',
  brandTarget: '_self',
  fontBase: "'Hanken Grotesk Variable', ui-sans-serif, system-ui, sans-serif",
  colorPrimary: accent,
  // A darker accent, because Storybook puts light text on it.
  colorSecondary: '#8f5a0c',
  appBg: panel,
  appContentBg: background,
  appPreviewBg: background,
  appHoverBg: control,
  appBorderColor: line,
  appBorderRadius: 4,
  textColor: foreground,
  textInverseColor: background,
  textMutedColor: muted,
  barBg: panel,
  barTextColor: muted,
  barHoverColor: foreground,
  barSelectedColor: accent,
  buttonBg: control,
  buttonBorder: line,
  inputBg: control,
  inputBorder: line,
  inputTextColor: foreground,
  inputBorderRadius: 4,
});
