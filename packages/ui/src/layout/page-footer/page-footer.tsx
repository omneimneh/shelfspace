import { ark } from '@ark-ui/react/factory';
import type { ReactElement, ReactNode } from 'react';

export type PageFooterProps = {
  intro: ReactNode;
  groups: { title: string; links: ReactElement[] }[];
  legal: ReactNode;
};

export function PageFooter({ intro, groups, legal }: PageFooterProps) {
  return (
    <footer className="mt-20 border-t-4 border-accent bg-linear-to-b from-accent/15 to-transparent to-30% gutter pt-12 pb-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div className="col-span-2 max-w-sm md:col-span-1">{intro}</div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-2 font-extrabold">{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.key}>
                  <ark.span
                    asChild
                    className="inline-flex min-h-11 items-center text-left text-muted no-underline hover:text-accent md:min-h-9"
                  >
                    {link}
                  </ark.span>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mt-12 border-t border-line pt-6 text-[15px] text-muted">
        {legal}
      </div>
    </footer>
  );
}
