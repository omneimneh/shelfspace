import { Button } from '@shelfspace/ui/button';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';

export function MessagePage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[60svh] flex-col items-start justify-center gutter py-16">
      <h1 className="title text-[clamp(52px,9vw,120px)]">{title}</h1>
      <p className="mt-5 mb-7 max-w-lg text-lg">{children}</p>
      <Button asChild>
        <Link to={paths.home}>Back to the home page</Link>
      </Button>
    </div>
  );
}
