import { Collapsible } from '@ark-ui/react/collapsible';
import { type ReactNode, useState } from 'react';
import { ChevronDown } from '../../foundations/icons.ts';

export type DisclosureProps = {
  title: string;
  /** Says what is inside while it is closed, such as how many choices. */
  note?: ReactNode;
  defaultOpen?: boolean;
  /** Opens it when this turns true, such as after a problem inside. */
  opensOn?: boolean;
  children: ReactNode;
};

/** Hides details until someone wants them. Closed fields still go with a form. */
export function Disclosure({
  title,
  note,
  defaultOpen = false,
  opensOn = false,
  children,
}: DisclosureProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen || opensOn);
  const [didOpenOn, setDidOpenOn] = useState(opensOn);
  if (opensOn !== didOpenOn) {
    setDidOpenOn(opensOn);
    if (opensOn) setIsOpen(true);
  }
  return (
    <Collapsible.Root
      open={isOpen}
      onOpenChange={({ open }) => setIsOpen(open)}
      // Browsers cannot point at a wrong field while it is hidden.
      onInvalidCapture={() => setIsOpen(true)}
    >
      <Collapsible.Trigger className="group/disclosure inline-flex min-h-11 cursor-pointer items-center gap-2 text-left font-extrabold hover:text-accent">
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-accent transition-transform duration-200 group-data-[state=closed]/disclosure:-rotate-90"
        />
        {title}
        {note ? (
          <span className="ml-1 font-semibold text-muted">{note}</span>
        ) : null}
      </Collapsible.Trigger>
      <Collapsible.Content>
        <div className="pt-4 pb-2">{children}</div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
