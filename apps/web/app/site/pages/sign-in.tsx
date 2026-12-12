import { useSearchParams } from 'react-router';
import { MessagePage } from '../features/shell/message-page.tsx';
import { paths } from '../paths.ts';

export const meta = () => [
  { title: 'Sign in | Shelfspace' },
  { name: 'robots', content: 'noindex' },
];

export default function SignIn() {
  const [query] = useSearchParams();
  const next = query.get('next');
  return (
    <MessagePage title="Sign in">
      {next === paths.lists
        ? 'Your lists are private, so you need to sign in first. '
        : ''}
      {next?.startsWith(`${paths.movies}/`)
        ? 'You need an account to keep movies on a list. '
        : ''}
      Accounts are not ready yet.
    </MessagePage>
  );
}
