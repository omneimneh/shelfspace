import type { ReactNode } from 'react';
import { MessagePage } from '../shell/message-page.tsx';
import { draftFacts, type LegalFacts, legalFacts } from './legal-facts.ts';

export type LegalPageProps = {
  title: string;
  children: (facts: LegalFacts) => ReactNode;
};

/** A long text in plain words. Use `LegalSection` inside. */
export function LegalPage({ title, children }: LegalPageProps) {
  const facts = legalFacts ?? (import.meta.env.DEV ? draftFacts : null);
  if (!facts)
    return (
      <MessagePage title="Still filming">
        This page is not ready yet. The home page is open.
      </MessagePage>
    );
  return (
    <div className="gutter pt-10 md:pt-14">
      <h1 className="title text-[clamp(52px,9vw,120px)]">{title}</h1>
      <p className="mt-4 text-muted">Last updated: {facts.updated}</p>
      <div className="max-w-2xl text-[17px] leading-relaxed [&_a]:underline [&_a]:underline-offset-3 [&_a:hover]:text-accent [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children(facts)}
      </div>
    </div>
  );
}

export type LegalSectionProps = { title: string; children: ReactNode };

export const LegalSection = ({ title, children }: LegalSectionProps) => (
  <section className="mt-11">
    <h2 className="text-2xl font-extrabold">{title}</h2>
    {children}
  </section>
);
