import type { ReactNode } from 'react';

/** A panel with a torn lower edge, for one short task such as a form. */
export function TicketPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative border-t-4 border-accent bg-panel px-5 pt-7 pb-6 shadow-2xl shadow-black after:absolute after:inset-x-0 after:-bottom-2.75 after:h-3 after:bg-[radial-gradient(circle_at_10px_12px,transparent_7px,var(--color-panel)_7.5px)] after:bg-size-[20px_12px] after:bg-repeat-x md:px-9 md:pt-9">
      {children}
    </div>
  );
}
