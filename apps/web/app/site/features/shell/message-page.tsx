import { MessagePage as Message } from '@shelfspace/ui/message-page';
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
    <Message
      title={title}
      action={<Link to={paths.home}>Back to the home page</Link>}
    >
      {children}
    </Message>
  );
}
