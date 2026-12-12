import type { ReactElement, ReactNode } from 'react';
import { Button } from '../../controls/button/button.tsx';

export type MessagePageProps = {
  title: string;
  children: ReactNode;
  /** A link that leads somewhere useful. It looks like a button. */
  action?: ReactElement;
};

/** Fills a page that has nothing else to show, such as an error. */
export function MessagePage({ title, children, action }: MessagePageProps) {
  return (
    <div className="flex min-h-[60svh] flex-col items-start justify-center gutter py-16">
      <h1 className="title text-[clamp(52px,9vw,120px)]">{title}</h1>
      <p className="mt-5 mb-7 max-w-lg text-lg">{children}</p>
      {action ? <Button asChild>{action}</Button> : null}
    </div>
  );
}
