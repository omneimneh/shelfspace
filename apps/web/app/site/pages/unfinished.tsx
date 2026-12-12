import { MessagePage } from '../features/shell/message-page.tsx';

export const meta = () => [
  { title: 'Not ready yet | Shelfspace' },
  { name: 'robots', content: 'noindex' },
];

export default function Unfinished() {
  return (
    <MessagePage title="Still filming">
      This page is not ready yet. The home page is open.
    </MessagePage>
  );
}
