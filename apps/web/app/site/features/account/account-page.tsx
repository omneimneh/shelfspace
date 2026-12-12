import { Button } from '@shelfspace/ui/button';
import type { ReactNode } from 'react';
import { Form, useNavigation } from 'react-router';

export type AccountPageProps = {
  title: string;
  lead: ReactNode;
  children?: ReactNode;
};

/** One step of signing in or joining, on the ticket. */
export function AccountPage({ title, lead, children }: AccountPageProps) {
  return (
    <>
      <h1 className="title text-[clamp(48px,5.2vw,76px)]">{title}</h1>
      <p className="mt-3.5 text-[17px] wrap-anywhere">{lead}</p>
      {children}
    </>
  );
}

export type AccountFormProps = {
  /** What went wrong with the whole form. */
  problem?: string | undefined;
  submit: string;
  children?: ReactNode;
};

export function AccountForm({ problem, submit, children }: AccountFormProps) {
  const isBusy = useNavigation().state !== 'idle';
  return (
    <Form method="post" noValidate className="mt-6 grid gap-3.5">
      {problem ? (
        <p role="alert" className="font-semibold text-danger">
          {problem}
        </p>
      ) : null}
      {children}
      <Button type="submit" disabled={isBusy} className="mt-1 w-full">
        {submit}
      </Button>
    </Form>
  );
}

export function AccountLinks({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex flex-wrap gap-x-6 font-semibold text-accent [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground">
      {children}
    </p>
  );
}
