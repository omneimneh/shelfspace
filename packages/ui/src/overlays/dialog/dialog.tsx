import { Dialog as ArkDialog } from '@ark-ui/react/dialog';
import { Portal } from '@ark-ui/react/portal';
import type { ReactNode } from 'react';
import { IconButton } from '../../controls/button/button.tsx';
import { X } from '../../foundations/icons.ts';

const variants = {
  panel: {
    backdrop: 'bg-black/70',
    positioner: 'items-end p-3 md:items-center',
    content: 'w-full max-w-lg rounded-md bg-panel p-5 md:p-8',
    title: 'text-2xl font-extrabold',
  },
  /** Covers the whole page. */
  fullscreen: {
    backdrop: 'bg-background',
    positioner: 'items-stretch',
    content: 'flex min-h-full w-full flex-col px-4 pt-2.5 pb-8',
    title: 'sr-only',
  },
  /** Wide, over a nearly black page, for video and images. */
  media: {
    backdrop: 'bg-black/95',
    positioner: 'items-center p-3 md:p-6',
    content: 'w-full max-w-5xl',
    title: 'text-xl font-extrabold',
  },
};

export type DialogProps = {
  title: string;
  open: boolean;
  onClose: () => void;
  variant?: keyof typeof variants;
  children: ReactNode;
};

export function Dialog({
  title,
  open,
  onClose,
  variant = 'panel',
  children,
}: DialogProps) {
  const styles = variants[variant];
  return (
    <ArkDialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open) onClose();
      }}
      lazyMount
      unmountOnExit
    >
      <Portal>
        <ArkDialog.Backdrop
          className={`fixed inset-0 z-40 transition-opacity duration-200 starting:opacity-0 ${styles.backdrop}`}
        />
        <ArkDialog.Positioner
          className={`fixed inset-0 z-50 flex justify-center overflow-y-auto ${styles.positioner}`}
        >
          <ArkDialog.Content
            className={`transition duration-300 outline-none starting:translate-y-3 starting:opacity-0 ${styles.content}`}
          >
            <div className="mb-4 flex min-h-11 items-center justify-between gap-4">
              <ArkDialog.Title className={styles.title}>
                {title}
              </ArkDialog.Title>
              <ArkDialog.CloseTrigger asChild>
                <IconButton label="Close" className="ml-auto">
                  <X aria-hidden="true" />
                </IconButton>
              </ArkDialog.CloseTrigger>
            </div>
            {children}
          </ArkDialog.Content>
        </ArkDialog.Positioner>
      </Portal>
    </ArkDialog.Root>
  );
}
