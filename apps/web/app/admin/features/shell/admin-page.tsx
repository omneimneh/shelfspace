import type { ReactNode } from 'react';

export type AdminPageProps = {
  title: string;
  /** What just happened, or what the page is for. Screen readers hear changes. */
  note: string;
  action?: ReactNode;
  children?: ReactNode;
};

export function AdminPage({ title, note, action, children }: AdminPageProps) {
  return (
    <div className="gutter pt-5 pb-18">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="title text-[clamp(52px,6.4vw,96px)]">{title}</h1>
        {action}
      </div>
      <p aria-live="polite" className="mt-3.5 max-w-2xl text-[17px] text-muted">
        {note}
      </p>
      {children}
    </div>
  );
}
