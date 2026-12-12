import { useSearchParams } from 'react-router';
import { MessagePage } from '../features/shell/message-page.tsx';
import { paths } from '../paths.ts';

export const meta = () => [
  { title: 'Sign in | Shelfspace' },
  { name: 'robots', content: 'noindex' },
];

export default function SignIn() {
  const [query] = useSearchParams();
  return (
    <MessagePage title="Sign in">
      {query.get('next') === paths.lists
        ? 'Your lists are private, so you need to sign in first. '
        : ''}
      Accounts are not ready yet.
    </MessagePage>
  );
}
