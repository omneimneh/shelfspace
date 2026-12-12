import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { Logo } from './logo.tsx';

/**
 * The picture that link previews show. After a change, save this story at
 * 1200 by 630 pixels as `apps/web/public/share.jpg`.
 */
const meta = {
  title: 'Layout/Share image',
  parameters: { layout: 'fullscreen' },
  // The app never shows this, so its styles stay out of the shared CSS.
  render: () => (
    <div
      style={{
        position: 'relative',
        width: 1200,
        height: 630,
        overflow: 'hidden',
        background: `
          linear-gradient(to right, var(--color-background) 30%, transparent 75%),
          conic-gradient(from 196deg at 88% -4%, transparent, rgb(255 178 62 / 0.75) 24deg, rgb(255 178 62 / 0.2) 48deg, transparent 72deg),
          var(--color-background)`,
      }}
    >
      <Perforations style={{ top: 22 }} />
      <Perforations style={{ bottom: 22 }} />
      <div
        style={{
          position: 'absolute',
          top: 92,
          left: 72,
          scale: '2.1',
          transformOrigin: 'top left',
        }}
      >
        <Logo />
      </div>
      <p
        className="title"
        style={{
          position: 'absolute',
          bottom: 84,
          left: 72,
          width: 900,
          fontSize: 158,
        }}
      >
        Find a movie for tonight
      </p>
    </div>
  ),
} satisfies Meta;

export default meta;

export const ShareImage: StoryObj<typeof meta> = {};

/** The holes along the edge of a film. */
function Perforations({ style }: { style: CSSProperties }) {
  return (
    <div
      style={{
        position: 'absolute',
        insetInline: 0,
        height: 18,
        background:
          'repeating-linear-gradient(90deg, transparent 0 14px, rgb(246 239 226 / 0.22) 14px 40px)',
        ...style,
      }}
    />
  );
}
