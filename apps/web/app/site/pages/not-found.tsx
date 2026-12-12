import { data } from 'react-router';
import { MessagePage } from '../features/shell/message-page.tsx';

export const loader = () => data(null, { status: 404 });

export const meta = () => [
  { title: 'Page not found | Shelfspace' },
  { name: 'robots', content: 'noindex' },
];

export default function NotFound() {
  return (
    <MessagePage title="Lost reel">
      We could not find this page. Check the address, or start again.
    </MessagePage>
  );
}
